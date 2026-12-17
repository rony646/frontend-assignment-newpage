export type LogChannel = 'vitals' | 'client-error' | 'server-error';

export function logEvent(channel: LogChannel, payload: object): void {
  console.info(JSON.stringify({ channel, at: new Date().toISOString(), ...payload }));
}
