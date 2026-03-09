import { 
  Protocol, 
  SimulationEvent, 
  SimulationStepType, 
  EthernetFrame,
  TcpSegment,
  IpPacket,
  TransportProtocol,
  NetworkConfig
} from '../types';
import { buildApplication, createTcpSegment } from '../protocols/transport';
import { encapsulateIp, fragmentIp } from '../protocols/network';
import { encapsulateEthernet, routeThroughRouter } from '../protocols/link';

export const runSimulation = (
  text: string, 
  protocol: Protocol, 
  mtu: number,
  auth?: { user?: string; password?: string },
  config?: NetworkConfig
) => {
  const transport = protocol === Protocol.VOIP ? TransportProtocol.UDP : TransportProtocol.TCP;
  const events: SimulationEvent[] = [];
  const addEvent = (type: SimulationStepType, layer: any, desc: string, data?: any, extra?: Partial<SimulationEvent>) => {
    events.push({ 
      id: Math.random().toString(36).substr(2, 9), 
      type, 
      layer, 
      description: desc, 
      data,
      tcpFlags: extra?.tcpFlags,
      ...extra
    });
  };

  const netConfig: NetworkConfig = config || {
    hostA: { name: 'Host A', ip: '192.168.1.10', mac: 'AA:BB:CC:DD:EE:01' },
    router: { name: 'Router', ip: 'GW: 192.168.1.1', mac: 'AA:BB:CC:DD:EE:RR' },
    hostB: { name: 'Host B', ip: '8.8.8.8', mac: 'AA:BB:CC:DD:EE:02' },
    windowSize: 2
  };

  const ips = { src: netConfig.hostA.ip, dst: netConfig.hostB.ip };
  const macs = { hostA: netConfig.hostA.mac, router: netConfig.router.mac, hostB: netConfig.hostB.mac };

  // Helper for full transmission of a segment
  const transmitSegment = (segment: TcpSegment, description: string, isReverse: boolean = false, phase: string = 'Other') => {
    const currentIps = isReverse ? { src: ips.dst, dst: ips.src } : ips;
    const currentMacs = isReverse 
      ? { src: macs.hostB, dst: macs.router, next: macs.hostA } 
      : { src: macs.hostA, dst: macs.router, next: macs.hostB };
    
    const ipPacket = encapsulateIp(segment, currentIps);
    const fragments = fragmentIp(ipPacket, mtu);
    
    fragments.forEach((frag, fIdx) => {
      const fragInfo = fragments.length > 1 ? ` (Frag ${fIdx + 1}/${fragments.length})` : '';
      const startPos = isReverse ? 'HostB' : 'HostA';
      const startLink = isReverse ? 'LinkB' : 'LinkA';
      const endPos = isReverse ? 'HostA' : 'HostB';
      const endLink = isReverse ? 'LinkA' : 'LinkB';
      const startName = isReverse ? netConfig.hostB.name : netConfig.hostA.name;
      const endName = isReverse ? netConfig.hostA.name : netConfig.hostB.name;

      const frameA = encapsulateEthernet(frag, { src: currentMacs.src, dst: currentMacs.dst });
      
      addEvent(SimulationStepType.ENCAPSULATION, 'Link', `${startName}: Encapsulating ${description}${fragInfo}`, frameA, { networkPosition: startPos, tcpFlags: segment.flags, phase });
      addEvent(SimulationStepType.TRANSMISSION, 'Physical', `${startLink}: Sending ${description}${fragInfo} to ${netConfig.router.name}`, frameA, { networkPosition: startLink, tcpFlags: segment.flags, phase });
      
      const frameR = routeThroughRouter(frameA, currentMacs.next);
      addEvent(SimulationStepType.ROUTING, 'Network', `${netConfig.router.name}: Forwarding ${description}${fragInfo}`, frameR, { networkPosition: 'Router', tcpFlags: segment.flags, phase });
      addEvent(SimulationStepType.TRANSMISSION, 'Physical', `${endLink}: Sending ${description}${fragInfo} to ${endName}`, frameR, { networkPosition: endLink, tcpFlags: segment.flags, phase });
      
      addEvent(SimulationStepType.DECAPSULATION, 'Link', `${endName}: Received ${description}${fragInfo}`, frameR, { networkPosition: endPos, tcpFlags: segment.flags, phase });
    });
  };

  // 1. TCP Handshake (if applicable)
  if (transport === TransportProtocol.TCP) {
    addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `TCP Handshake: ${netConfig.hostA.name} sending SYN`, null, { networkPosition: 'HostA', phase: 'Handshake' });
    const syn = createTcpSegment('', protocol, TransportProtocol.TCP, ['SYN'], 100);
    transmitSegment(syn, 'SYN', false, 'Handshake');

    addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `TCP Handshake: ${netConfig.hostB.name} sending SYN-ACK`, null, { networkPosition: 'HostB', phase: 'Handshake' });
    const synAck = createTcpSegment('', protocol, TransportProtocol.TCP, ['SYN', 'ACK'], 500, 101);
    transmitSegment(synAck, 'SYN-ACK', true, 'Handshake');

    addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `TCP Handshake: ${netConfig.hostA.name} sending ACK`, null, { networkPosition: 'HostA', phase: 'Handshake' });
    const ack = createTcpSegment('', protocol, TransportProtocol.TCP, ['ACK'], 101, 501);
    transmitSegment(ack, 'ACK', false, 'Handshake');
  }

  // 2. Data Transmission
  const appMsg = buildApplication(protocol, text, auth);
  addEvent(SimulationStepType.ENCAPSULATION, 'Application', `${netConfig.hostA.name}: Created ${protocol} message (${appMsg.size} bytes)`, appMsg, { networkPosition: 'HostA', phase: 'Data Preparation' });
  
  // If message is large, split into multiple segments
  const segmentsToSend = appMsg.size > 100 ? Math.ceil(appMsg.size / 100) : 1;
  
  // Window logic: if windowSize is 1, we send and wait. If 2, we send both then wait.
  if (netConfig.windowSize === 1 || transport === TransportProtocol.UDP) {
    for (let i = 0; i < segmentsToSend; i++) {
      const currentPhase = `Data: Segment ${i + 1}`;
      const segmentDesc = segmentsToSend > 1 ? `DATA (Segment ${i + 1}/${segmentsToSend})` : 'DATA';
      const dataSeg = createTcpSegment(appMsg, protocol, transport, ['ACK', 'PSH'], 101 + (i * 100));
      transmitSegment(dataSeg, segmentDesc, false, currentPhase);

      if (transport === TransportProtocol.TCP) {
        addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `${netConfig.hostB.name}: Window is 1. Sending immediate ACK for segment ${i + 1}.`, null, { networkPosition: 'HostB', phase: currentPhase });
        const immediateAckSeg = createTcpSegment('', protocol, TransportProtocol.TCP, ['ACK'], 501, 101 + ((i + 1) * 100));
        transmitSegment(immediateAckSeg, `ACK ${i + 1}`, true, currentPhase);
      }
    }
  } else {
    // windowSize >= 2 (TCP only)
    for (let i = 0; i < segmentsToSend; i++) {
      const currentPhase = `Data: Segment ${i + 1}`;
      const segmentDesc = segmentsToSend > 1 ? `DATA (Segment ${i + 1}/${segmentsToSend})` : 'DATA';
      const dataSeg = createTcpSegment(appMsg, protocol, transport, ['ACK', 'PSH'], 101 + (i * 100));
      transmitSegment(dataSeg, segmentDesc, false, currentPhase);

      // Simple pipelining: ACK every 2 segments or last segment
      if ((i + 1) % 2 === 0 || i === segmentsToSend - 1) {
        addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `${netConfig.hostB.name}: Sending cumulative ACK.`, null, { networkPosition: 'HostB', phase: currentPhase });
        const ackSeg = createTcpSegment('', protocol, TransportProtocol.TCP, ['ACK'], 501, 101 + ((i + 1) * 100));
        transmitSegment(ackSeg, 'Cumulative ACK', true, currentPhase);
      } else {
        addEvent(SimulationStepType.ENCAPSULATION, 'Transport', `${netConfig.hostB.name}: Segment received. Waiting for next segment (Window: 2)...`, null, { networkPosition: 'HostB', phase: currentPhase });
      }
    }
  }

  // 3. Final Reassembly at Host B
  addEvent(SimulationStepType.REASSEMBLY, 'Network', `${netConfig.hostB.name}: Reassembling segments and extracting payload`, null, { networkPosition: 'HostB', phase: 'Reassembly' });
  addEvent(SimulationStepType.DECAPSULATION, 'Application', `${netConfig.hostB.name}: Recovered original message`, appMsg, { networkPosition: 'HostB', phase: 'Reassembly' });

  return { events, frames: [], originalMessage: text, protocol, mtu, config: netConfig };
};
