import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentsService {
  async simulatePayment(orderId: string, success = true) {
    return {
      orderId,
      success,
      message: success ? 'Payment simulated successfully' : 'Payment failed',
      timestamp: new Date(),
    };
  }
}
