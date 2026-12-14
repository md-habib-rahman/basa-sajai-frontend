import { api } from "../lib/api";

export const checkCustomerFraudRisk = async (phone) => {
  const response = await api.get("/fraud-check", {
    params: { phone },
  });
  return response.data;
};
