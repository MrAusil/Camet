import type { IPaymentProvider } from './payment-provider.interface.js';
import { SimulatedProvider } from './simulated.provider.js';
import { BadRequestError } from '../../../common/errors/index.js';
import { paymentConfig } from '../../../common/config/index.js';

const providerInstances = new Map<string, IPaymentProvider>();

export class ProviderFactory {
  static getProvider(name?: string): IPaymentProvider {
    const providerName = name ?? paymentConfig.provider;
    const existing = providerInstances.get(providerName);
    if (existing) return existing;

    let provider: IPaymentProvider;
    switch (providerName) {
      case 'simulated':
        provider = new SimulatedProvider();
        break;
      // Future providers:
      // case 'razorpay':
      //   provider = new RazorpayProvider();
      //   break;
      // case 'stripe':
      //   provider = new StripeProvider();
      //   break;
      // case 'cashfree':
      //   provider = new CashfreeProvider();
      //   break;
      // case 'paypal':
      //   provider = new PayPalProvider();
      //   break;
      default:
        throw new BadRequestError(`Unknown payment provider: ${providerName}`);
    }

    providerInstances.set(providerName, provider);
    return provider;
  }

  static getAvailableProviders(): string[] {
    return ['simulated'];
  }
}
