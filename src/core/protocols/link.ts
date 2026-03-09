import { IpPacket, EthernetFrame } from '../types';

export const encapsulateEthernet = (
  ipPacket: IpPacket,
  macs: { src: string; dst: string }
): EthernetFrame => {
  return {
    sourceMac: macs.src,
    destMac: macs.dst,
    etherType: '0x0800', // IPv4
    payload: ipPacket,
    headerSize: 14,
    totalSize: 14 + ipPacket.totalSize,
  };
};

export const routeThroughRouter = (frame: EthernetFrame, nextMac: string): EthernetFrame => {
  const newIpPacket = {
    ...frame.payload,
    ttl: frame.payload.ttl - 1,
  };

  return {
    ...frame,
    sourceMac: frame.destMac, // Router's egress MAC
    destMac: nextMac,         // Next hop MAC
    payload: newIpPacket,
  };
};
