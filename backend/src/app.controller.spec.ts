import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns a healthy status', () => {
    expect(new AppController().getHealth()).toEqual({ status: 'ok' });
  });
});
