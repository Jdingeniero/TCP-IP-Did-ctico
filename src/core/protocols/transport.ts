import { Protocol, ApplicationMessage, TcpSegment, TransportProtocol } from '../types';

export const buildApplication = (protocol: Protocol, text: string, auth?: { user?: string; password?: string }): ApplicationMessage => {
  let formattedText = text;
  switch (protocol) {
    case Protocol.SMTP:
      formattedText = `DATA\n${text}\n.`;
      break;
    case Protocol.SSH:
      formattedText = `AUTH USER: ${auth?.user} PASS: ${auth?.password}\nCOMMAND: ${text}`;
      break;
    case Protocol.HTTP:
      formattedText = `GET /message HTTP/1.1\nHost: example.com\n\n${text}`;
      break;
    case Protocol.FTP:
      formattedText = `LIST ${text}`;
      break;
    case Protocol.VOIP:
      formattedText = `VOIP_STREAM: ${text}`;
      break;
  }
  return {
    protocol,
    text: formattedText,
    size: formattedText.length,
    ...auth
  };
};

export const createTcpSegment = (
  appPayload: ApplicationMessage | string,
  protocol: Protocol,
  transport: TransportProtocol,
  flags: string[] = ['ACK', 'PSH'],
  seq: number = 100,
  ack?: number
): TcpSegment => {
  const ports: Record<Protocol, number> = {
    [Protocol.SSH]: 22,
    [Protocol.FTP]: 21,
    [Protocol.SMTP]: 25,
    [Protocol.HTTP]: 80,
    [Protocol.VOIP]: 5060,
  };

  const payloadSize = typeof appPayload === 'string' ? appPayload.length : appPayload.size;

  return {
    transportProtocol: transport,
    sourcePort: 49152 + Math.floor(Math.random() * 1000),
    destPort: ports[protocol],
    sequenceNumber: seq,
    ackNumber: ack,
    flags,
    payload: appPayload,
    headerSize: transport === TransportProtocol.TCP ? 20 : 8,
    totalSize: (transport === TransportProtocol.TCP ? 20 : 8) + payloadSize,
  };
};

export const encapsulateTcp = (appMsg: ApplicationMessage): TcpSegment => {
  // Default legacy helper for simpler calls
  return createTcpSegment(appMsg, appMsg.protocol, TransportProtocol.TCP);
};
