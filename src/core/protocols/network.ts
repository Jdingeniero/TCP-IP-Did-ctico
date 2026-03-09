import { TcpSegment, IpPacket } from '../types';

export const encapsulateIp = (
  tcpSeg: TcpSegment,
  ips: { src: string; dst: string },
  ttl: number = 64
): IpPacket => {
  return {
    sourceIp: ips.src,
    destIp: ips.dst,
    ttl,
    id: Math.floor(Math.random() * 65535),
    flags: { df: false, mf: false },
    fragmentOffset: 0,
    payload: tcpSeg,
    headerSize: 20,
    totalSize: 20 + tcpSeg.totalSize,
  };
};

export const fragmentIp = (packet: IpPacket, mtu: number): IpPacket[] => {
  const ipHeaderSize = 20;
  const maxPayloadSize = mtu - ipHeaderSize;
  
  // In a real scenario, we'd serialize the TCP segment. 
  // Here we simulate by splitting the total size.
  const tcpTotalSize = (packet.payload as TcpSegment).totalSize;
  
  if (packet.totalSize <= mtu) {
    return [packet];
  }

  const fragments: IpPacket[] = [];
  let remainingBytes = tcpTotalSize;
  let offset = 0;

  while (remainingBytes > 0) {
    const currentPayloadSize = Math.min(remainingBytes, maxPayloadSize);
    const isLast = remainingBytes <= maxPayloadSize;

    fragments.push({
      ...packet,
      flags: { df: false, mf: !isLast },
      fragmentOffset: offset,
      totalSize: ipHeaderSize + currentPayloadSize,
      // We store a string representation or slice for didactic purposes
      payload: `Fragment of TCP Segment [Offset: ${offset}, Size: ${currentPayloadSize}]`,
    });

    remainingBytes -= currentPayloadSize;
    offset += Math.floor(currentPayloadSize / 8); // Offset is in 8-byte blocks
  }

  return fragments;
};
