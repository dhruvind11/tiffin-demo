import { Notification, Invoice } from "../types";
import { storageService } from "./storageService";

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function runNotificationJobs(): void {
  const config = storageService.getConfig();
  const subscriptions = storageService.getSubscriptions();
  const notifications = storageService.getNotifications();
  const invoices = storageService.getInvoices();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  subscriptions.forEach((subscription) => {
    if (subscription.status !== "ACTIVE") return;

    const endDate = new Date(subscription.endDate);
    endDate.setHours(0, 0, 0, 0);

    const daysUntilExpiry = Math.ceil(
      (endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiry === config.notificationDaysBeforeExpiry) {
      const existingNotif = notifications.find(
        (n) =>
          n.userId === subscription.customerId &&
          n.type === "SUBSCRIPTION_ENDING" &&
          n.message.includes(subscription.id)
      );

      if (!existingNotif) {
        const newNotification: Notification = {
          id: generateId(),
          userId: subscription.customerId,
          type: "SUBSCRIPTION_ENDING",
          message: `Your subscription is ending in ${daysUntilExpiry} days. Renew now to continue enjoying meals!`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        notifications.push(newNotification);
      }
    }

    if (daysUntilExpiry < 0 && subscription.status === "ACTIVE") {
      subscriptions.find((s) => s.id === subscription.id)!.status = "EXPIRED";

      const existingInvoice = invoices.find(
        (inv) => inv.subscriptionId === subscription.id && inv.isFinal
      );

      if (!existingInvoice) {
        const invoice: Invoice = {
          id: generateId(),
          subscriptionId: subscription.id,
          customerId: subscription.customerId,
          storeId: subscription.storeId,
          amount: subscription.totalAmount,
          generatedAt: new Date().toISOString(),
          isFinal: true,
        };
        invoices.push(invoice);

        const billNotification: Notification = {
          id: generateId(),
          userId: subscription.customerId,
          type: "BILL_GENERATED",
          message: `Your final bill of ₹${subscription.totalAmount} has been generated.`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        notifications.push(billNotification);
      }
    }
  });

  storageService.setSubscriptions(subscriptions);
  storageService.setNotifications(notifications);
  storageService.setInvoices(invoices);
}
