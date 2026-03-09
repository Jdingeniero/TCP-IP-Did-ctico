export enum Protocol {
  SSH = 'SSH',
  FTP = 'FTP',
  SMTP = 'SMTP',
  HTTP = 'HTTP',
  VOIP = 'VoIP'
}

export enum TransportProtocol {
  TCP = 'TCP',
  UDP = 'UDP'
}

export interface ApplicationMessage {
  protocol: Protocol;
  text: string;
  size: number;
  user?: string;
  password?: string;
}

export interface TcpSegment {
  transportProtocol: TransportProtocol;
  sourcePort: number;
  destPort: number;
  sequenceNumber: number;
  ackNumber?: number;
  flags: string[];
  payload: ApplicationMessage | string;
  headerSize: number;
  totalSize: number;
}

export interface IpPacket {
  sourceIp: string;
  destIp: string;
  ttl: number;
  id: number;
  flags: { df: boolean; mf: boolean };
  fragmentOffset: number;
  payload: TcpSegment | string; // string if fragmented
  headerSize: number;
  totalSize: number;
}

export interface EthernetFrame {
  sourceMac: string;
  destMac: string;
  etherType: string;
  payload: IpPacket;
  headerSize: number;
  totalSize: number;
}

export enum SimulationStepType {
  ENCAPSULATION = 'ENCAPSULATION',
  FRAGMENTATION = 'FRAGMENTATION',
  ROUTING = 'ROUTING',
  DECAPSULATION = 'DECAPSULATION',
  REASSEMBLY = 'REASSEMBLY',
  TRANSMISSION = 'TRANSMISSION'
}

export interface SimulationEvent {
  id: string;
  type: SimulationStepType;
  layer: 'Application' | 'Transport' | 'Network' | 'Link' | 'Physical';
  description: string;
  data?: any;
  networkPosition?: 'HostA' | 'LinkA' | 'Router' | 'LinkB' | 'HostB';
  fragmentIndex?: number;
  tcpFlags?: string[];
  phase?: string;
}

export interface NetworkConfig {
  hostA: { name: string; ip: string; mac: string };
  router: { name: string; ip: string; mac: string };
  hostB: { name: string; ip: string; mac: string };
  windowSize: number;
}

export interface SimulationState {
  events: SimulationEvent[];
  currentStepIndex: number;
  frames: EthernetFrame[];
  originalMessage: string;
  protocol: Protocol;
  mtu: number;
  config: NetworkConfig;
}
