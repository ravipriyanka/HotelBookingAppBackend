exports.getDashboard = (req, res) => {
  res.json({
    totalRevenue: 1250000,
    activeBookings: 42,
    avgStay: '3.2 Days',
    chartData: []
  });
};
