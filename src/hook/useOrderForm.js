// src/hooks/useOrderForm.js
import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "../lib/api";
import {
  emptyOrderForm,
  orderToForm,
  buildOrderPayload,
} from "../lib/orderForm";

export default function useOrderForm({ onSaved } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [formData, setFormData] = useState({
    ...emptyOrderForm(),
    referenceImages: [],
    newImageFiles: [],
  });
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditingOrderId(null);
    setFormData({
      ...emptyOrderForm(),
      referenceImages: [],
      newImageFiles: [],
    });
    setIsOpen(true);
  };

  const openEdit = (order) => {
    setEditingOrderId(order.id);
    setFormData({
      ...orderToForm(order),
      referenceImages: order.referenceImages || [],
      newImageFiles: [],
    });
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setEditingOrderId(null);
  };

  const submit = async (e, uploadedReferenceImages) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...buildOrderPayload(formData),
        referenceImages:
          uploadedReferenceImages ?? formData.referenceImages ?? [],
      };

      if (editingOrderId) {
        await api.put(`/orders/${editingOrderId}`, payload);
      } else {
        await api.post("/orders", payload);
      }

      close();
      onSaved?.();
      toast.success("Order saved successfully");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to save order",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isOpen,
    editingOrderId,
    formData,
    setFormData,
    submitting,
    openCreate,
    openEdit,
    close,
    submit,
  };
}
