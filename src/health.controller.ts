import { Controller, Get } from '@hazeljs/core';

@Controller('')
export class HealthController {
  @Get('health')
  health() {
    return {
      status: 'healthy',
      service: 'hazeljs-legal-document-analyzer',
      timestamp: new Date().toISOString(),
    };
  }
}
