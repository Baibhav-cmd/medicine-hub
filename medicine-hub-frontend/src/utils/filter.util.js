export const filterUtils = {
  filterUsers(users, searchTerm) {
    return users.filter(
      (u) =>
        u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  },

  filterMedicines(medicines, searchTerm) {
    return medicines.filter(
      (m) =>
        m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  },

  filterOrders(orders, searchTerm) {
    return orders.filter(
      (o) =>
        o.id?.toString().includes(searchTerm) ||
        o.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  },
};
