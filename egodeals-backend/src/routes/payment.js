import { Router } from "express";
const router = Router();
import Razorpay from "razorpay";
import prisma from "../utils/prisma.js";
import { createHmac } from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

router.post("/create-order", async (req, res) => {
  try {
    const { amount, currency, listingId, pricingOption, subscriptionId } =
      req.body;

    const subscriptionPlans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      select: {
        tierType: true,
        price: true,
      },
    });

    const pricingOptions = {};
    subscriptionPlans.forEach((plan) => {
      pricingOptions[plan.tierType] = Number(plan.price * 100);
    });

    if (!Object.keys(pricingOptions).includes(pricingOption)) {
      return res.status(400).json({ error: "Invalid pricing option" });
    }

    if (
      pricingOption !== "FREE" &&
      Number(amount) !== pricingOptions[pricingOption]
    ) {
      return res.status(400).json({
        error: "Amount doesn't match pricing option",
        expectedAmount: pricingOptions[pricingOption],
        receivedAmount: amount,
      });
    }

    // Handle free listing
    if (pricingOption === "FREE") {
      await updateListingAfterPayment(listingId, "FREE", "free_listing");
      return res.json({
        order: {
          id: "free_listing",
          amount: 0,
          currency: currency || "INR",
          status: "created",
        },
        success: true,
      });
    }

    // For paid plans
    const options = {
      amount: amount.toString(),
      currency: currency || "INR",
      receipt: `listing_${listingId}`,
      payment_capture: 1,
      notes: {
        listingId,
        pricingOption,
        subscriptionId,
      },
    };

    const order = await razorpay.orders.create(options);
    res.json({ order });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({
      error: "Failed to create payment order",
      details: error.message,
    });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      listingId,
      pricingOption,
      subscriptionId,
    } = req.body;

    if (pricingOption === "FREE") {
      return res.json({ success: true });
    }

    // Verify payment signature
    const generatedSignature = createHmac(
      "sha256",
      process.env.RAZORPAY_KEY_SECRET
    )
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    // Update listing and create subscription
    await prisma.$transaction(async (prisma) => {
      // Get subscription plan
      const plan = await prisma.subscriptionPlan.findFirst({
        where: { tierType: pricingOption },
      });

      if (!plan) {
        throw new Error("Subscription plan not found");
      }

      // Update listing with subscription
      await prisma.listing.update({
        where: { id: listingId },
        data: {
          status: "PENDING_APPROVAL",
          listingTier: pricingOption,
          expiresAt: new Date(Date.now() + plan.durationDays * 86400000),
          isBannerEnabled: plan.promotionDays > 0,
          subscriptionId: plan.id,
        },
      });

      // Create promotion if applicable
      if (plan.promotionDays > 0) {
        await prisma.promotion.create({
          data: {
            listingId,
            price: 0, // Included in subscription
            startDate: new Date(),
            endDate: new Date(Date.now() + plan.promotionDays * 86400000),
            durationDays: plan.promotionDays,
            isActive: true,
          },
        });
      }

      // Create payment record
      await prisma.payment.create({
        data: {
          listingId,
          amount: plan.price,
          currency: "INR",
          paymentMethod: "RAZORPAY",
          transactionId: razorpay_payment_id,
          status: "COMPLETED",
        },
      });
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Payment verification error:", error);
    res
      .status(500)
      .json({ error: error.message || "Payment verification failed" });
  }
});

async function updateListingAfterPayment(listingId, pricingOption, paymentId) {
  return await prisma.$transaction(async (prisma) => {
    // Update listing status to pending approval
    const listing = await prisma.listing.update({
      where: { id: listingId },
      data: {
        status: "PENDING_APPROVAL",
        listingType: pricingOption === "TopPageAd" ? "PREMIUM" : "FREE",
      },
    });

    // Create admin approval record
    await prisma.adminApproval.create({
      data: {
        listingId,
        adminId: "1", // or get an actual admin ID
        status: "PENDING_APPROVAL",
      },
    });

    if (pricingOption !== "Free") {
      const durationMap = {
        TopPage: "SEVEN_DAYS",
        TopPageAd: "THIRTY_DAYS",
      };

      await prisma.promotion.create({
        data: {
          listingId,
          price: pricingOption === "TopPage" ? 8.5 : 150,
          startDate: new Date(),
          endDate: new Date(
            Date.now() +
              (pricingOption === "TopPage" ? 7 * 86400000 : 30 * 86400000)
          ),
          duration: durationMap[pricingOption],
          isActive: true,
        },
      });
    }

    await prisma.payment.create({
      data: {
        listingId,
        amount: pricingOption === "TopPage" ? 8.5 : 150,
        currency: "INR",
        paymentMethod: "RAZORPAY",
        transactionId: paymentId,
        status: "COMPLETED",
      },
    });

    return listing;
  });
}

export default router;
