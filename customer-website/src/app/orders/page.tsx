'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { customerGet, customerPost } from '@/lib/customer-api';

type OrderItem = { id: string; sku: string; productName: string; quantity: number };
type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
  items: OrderItem[];
};
type Review = { id: string; orderItemId: string; rating: number; body: string };

export default function OrdersPage() {
  const { lang, customer, refreshCustomer } = useStore();
  const ar = lang === 'ar';
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [canceling, setCanceling] = useState('');
  const [reviewItemId, setReviewItemId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    setError('');
    try {
      const [orderList, myReviews] = await Promise.all([
        customerGet<Order[]>('/orders'),
        customerGet<Review[]>('/customers/reviews/me'),
      ]);
      setOrders(orderList);
      setReviews(myReviews);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'تعذر تحميل طلباتك.' : 'Unable to load your orders.'));
    } finally {
      setLoading(false);
    }
  }, [customer, ar]);

  useEffect(() => {
    if (!customer) return;
    void loadOrders();
  }, [customer, loadOrders]);

  const cancelOrder = async (id: string) => {
    setCanceling(id);
    setError('');
    setNotice('');
    try {
      await customerPost(`/orders/${id}/cancel`, {});
      setNotice(ar ? 'تم إلغاء الطلب.' : 'Order cancelled.');
      await loadOrders();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'تعذر إلغاء الطلب.' : 'Unable to cancel this order.'));
    } finally {
      setCanceling('');
    }
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewItemId) return;
    setSubmittingReview(true);
    setError('');
    setNotice('');
    try {
      await customerPost('/customers/reviews', {
        orderItemId: reviewItemId,
        rating,
        body: reviewBody.trim(),
      });
      setNotice(ar ? 'تم إرسال التقييم وإضافة النقاط المؤهلة.' : 'Verified review submitted and eligible points awarded.');
      setReviewItemId(null);
      setReviewBody('');
      setRating(5);
      await Promise.all([loadOrders(), refreshCustomer()]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'تعذر إرسال التقييم.' : 'Unable to submit review.'));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سجل الطلبات' : 'Order History'}</h1>
        <p className="mt-3 text-sm text-[#5B6573]">{ar ? 'سجّل الدخول لمشاهدة طلباتك.' : 'Sign in to view your orders.'}</p>
        <Link href="/login" className="mt-5 inline-block rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>
      </div>
    );
  }

  const reviewedIds = new Set(reviews.map((review) => review.orderItemId));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سجل الطلبات' : 'Order History'}</h1>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#16845B]">{notice}</p>}
      {loading && <p role="status" className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل الطلبات...' : 'Loading orders…'}</p>}
      <div className="space-y-3">
        {orders.map((order) => {
          const reviewEligible = order.status === 'DELIVERED' && order.paymentStatus === 'PAID';
          return (
            <article key={order.id} className="rounded-xl border border-[#D8E0EA] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-mono text-sm font-bold text-[#17365D]">{order.orderNumber}</div>
                  <div className="mt-1 text-xs text-[#5B6573]">{new Date(order.createdAt).toLocaleString()} • {Number(order.total).toFixed(2)} {order.currency}</div>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">{order.status}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{order.paymentStatus}</span>
                </div>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#5B6573]">
                {order.items.map((item) => (
                  <li key={`${order.id}-${item.sku}`} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{item.quantity} × {item.productName} <span className="font-mono">({item.sku})</span></span>
                    {reviewEligible && (
                      reviewedIds.has(item.id)
                        ? <span className="font-semibold text-[#16845B]">{ar ? 'تم التقييم' : 'Reviewed'}</span>
                        : (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewItemId(item.id);
                              setReviewBody('');
                              setRating(5);
                            }}
                            className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            {ar ? 'أضف تقييماً' : 'Write review'}
                          </button>
                        )
                    )}
                  </li>
                ))}
              </ul>
              {reviewItemId && order.items.some((item) => item.id === reviewItemId) && (
                <form onSubmit={submitReview} className="mt-4 space-y-3 rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] p-4">
                  <div className="text-xs font-bold text-[#17365D]">{ar ? 'تقييم عملية شراء موثقة' : 'Verified Purchase Review'}</div>
                  <div className="flex items-center gap-3 text-xs">
                    <label htmlFor="review-rating" className="font-semibold text-[#5B6573]">{ar ? 'التقييم' : 'Rating'}</label>
                    <select
                      id="review-rating"
                      value={rating}
                      onChange={(event) => setRating(Number(event.target.value))}
                      className="rounded-lg border border-[#D8E0EA] bg-white px-2.5 py-1.5"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>{value} / 5</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    minLength={2}
                    maxLength={2000}
                    rows={3}
                    value={reviewBody}
                    onChange={(event) => setReviewBody(event.target.value)}
                    placeholder={ar ? 'شارك تجربتك مع هذا المنتج...' : 'Share your experience with this product...'}
                    className="w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {submittingReview ? (ar ? 'جارٍ الإرسال...' : 'Submitting…') : (ar ? 'إرسال التقييم' : 'Submit review')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewItemId(null)}
                      className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-1.5 text-xs"
                    >
                      {ar ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </form>
              )}
              {(order.status === 'PENDING' || order.status === 'CONFIRMED') && order.paymentStatus !== 'PAID' && (
                <button disabled={canceling === order.id} onClick={() => void cancelOrder(order.id)} className="mt-3 rounded-lg border border-[#C43D3D] px-3 py-1.5 text-xs font-semibold text-[#C43D3D] disabled:opacity-50 cursor-pointer">
                  {canceling === order.id ? (ar ? 'جارٍ الإلغاء...' : 'Cancelling…') : (ar ? 'إلغاء الطلب' : 'Cancel order')}
                </button>
              )}
            </article>
          );
        })}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-xl border border-[#D8E0EA] bg-white p-5 text-sm text-[#5B6573]">{ar ? 'لا توجد طلبات بعد.' : 'No orders yet.'}</div>
        )}
      </div>
    </div>
  );
}
