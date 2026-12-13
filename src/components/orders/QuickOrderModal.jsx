// src/components/orders/QuickOrderModal.jsx
import React, { useEffect, useState } from "react";
import OrderModal from "./OrderModal";
import useOrderForm from "../../hook/useOrderForm";
import { fetchProducts } from "../../api/products.api";

export default function QuickOrderModal({ isOpen, onClose, onSaved }) {
  const [products, setProducts] = useState([]);

  const orderForm = useOrderForm({
    onSaved: () => {
      onSaved?.(); // Refresh dashboard data if passed
      onClose();
    },
  });

  // Initialize form state and fetch products when opened from DashboardHeader
  useEffect(() => {
    if (!isOpen) return;

    orderForm.openCreate();

    fetchProducts({ page: 1, limit: 200 })
      .then((res) => {
        // Adjust if your API returns { data: [...] } vs [...] directly
        setProducts(Array.isArray(res) ? res : res?.data || []);
      })
      .catch((err) => console.error("Failed to load products:", err));
  }, [isOpen]);

  const handleClose = () => {
    orderForm.close();
    onClose();
  };

  return (
    <OrderModal
      isOpen={isOpen && orderForm.isOpen}
      onClose={handleClose}
      editingOrderId={orderForm.editingOrderId}
      formData={orderForm.formData}
      setFormData={orderForm.setFormData}
      products={products}
      onSubmit={orderForm.submit}
      submitting={orderForm.submitting}
    />
  );
}
