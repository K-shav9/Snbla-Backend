import { Request, Response } from 'express';
import { extractApplePayPaymentDetails, validateApplePaySession } from '../services/applePay.service';

export async function validateApplePay(req: Request, res: Response): Promise<void> {
    try {
        const session = await validateApplePaySession(req.body);
        res.json(session);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
}
export async function applePayPaymentDeatils(req: Request, res: Response): Promise<void> {
    try {
        const session = await validateApplePaySession(req.body);
        res.json(session);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
}
export async function applePayExtractPaymentDeatils(req: Request, res: Response): Promise<void> {
    try {
        const session = await extractApplePayPaymentDetails(req.body);
        res.json(session);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
}
