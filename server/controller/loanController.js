const Loan = require("../models/loanSchema");
const Installment = require("../models/Installment");
const { requireSecurityPin } = require("./securityPinController");

function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function calculateEmi(principal, annualRate, tenureMonths) {
  const P = Number(principal) || 0;
  const n = Math.max(1, Math.round(Number(tenureMonths) || 1));
  const r = (Number(annualRate) || 0) / 12 / 100;
  if (P <= 0) return 0;
  if (r === 0) return round2(P / n);
  const factor = Math.pow(1 + r, n);
  return round2((P * r * factor) / (factor - 1));
}

function buildSchedule({ userEmail, loanId, principal, annualRate, tenureMonths, emiAmount, startDate }) {
  const P = Number(principal) || 0;
  const n = Math.max(1, Math.round(Number(tenureMonths) || 1));
  const r = (Number(annualRate) || 0) / 12 / 100;
  const emi = Number(emiAmount) > 0 ? Number(emiAmount) : calculateEmi(P, annualRate, n);
  const baseDate = startDate ? new Date(startDate) : new Date();
  let remaining = P;
  const rows = [];

  for (let i = 1; i <= n; i++) {
    const dueDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, baseDate.getDate());
    const interest = round2(remaining * r);
    let principle = round2(emi - interest);
    let rowEmi = round2(emi);

    if (i === n || principle >= remaining) {
      principle = round2(remaining);
      rowEmi = round2(principle + interest);
      remaining = 0;
    } else {
      remaining = round2(Math.max(0, remaining - principle));
    }

    rows.push({
      userEmail,
      loanId,
      installmentNo: i,
      dueDate,
      EMI: rowEmi,
      principle,
      interest,
      balance: remaining,
      status: "Pending",
      remark: "",
    });
  }

  return rows;
}

const getLoans = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const loans = await Loan.find({ userEmail }).sort({ startDate: -1, createdAt: 1 }).lean();
    const loanIds = loans.map((l) => l._id);
    const installments = await Installment.find({
      $or: [{ loanId: { $in: loanIds } }, { userEmail }],
    })
      .sort({ dueDate: 1, installmentNo: 1 })
      .lean();

    const byLoan = new Map();
    installments.forEach((inst) => {
      if (!inst.loanId) return;
      const key = String(inst.loanId);
      if (!byLoan.has(key)) byLoan.set(key, []);
      byLoan.get(key).push(inst);
    });

    const now = new Date();
    const enriched = loans.map((loan) => {
      const rows = (byLoan.get(String(loan._id)) || []).map((row) => {
        const isOverdue =
          row.status === "Pending" && row.dueDate && new Date(row.dueDate) < now;
        return isOverdue ? { ...row, effectiveStatus: "Overdue" } : { ...row, effectiveStatus: row.status || "Pending" };
      });

      const paidRows = rows.filter((r) => r.status === "Paid");
      const pendingRows = rows.filter((r) => r.status !== "Paid");
      const totalPaid = round2(paidRows.reduce((s, r) => s + (Number(r.EMI) || 0), 0));
      const principalPaid = round2(paidRows.reduce((s, r) => s + (Number(r.principle) || 0), 0));
      const interestPaid = round2(paidRows.reduce((s, r) => s + (Number(r.interest) || 0), 0));
      const totalScheduled = round2(rows.reduce((s, r) => s + (Number(r.EMI) || 0), 0));
      const remainingBalance =
        rows.length > 0
          ? round2(Math.max(0, Number(loan.principal) - principalPaid))
          : loan.status === "Closed"
            ? 0
            : round2(loan.principal);

      const nextDue = pendingRows.find((r) => r.dueDate) || null;
      const overdueCount = rows.filter((r) => r.effectiveStatus === "Overdue").length;

      return {
        ...loan,
        installments: rows,
        stats: {
          totalInstallments: rows.length,
          paidInstallments: paidRows.length,
          pendingInstallments: pendingRows.length,
          overdueCount,
          totalPaid,
          principalPaid,
          interestPaid,
          totalScheduled,
          remainingBalance,
          nextDue,
        },
      };
    });

    res.status(200).json({ message: "Loans fetched successfully!", data: enriched });
  } catch (err) {
    console.error("getLoans error:", err);
    res.status(500).json({ message: "Failed to fetch loans", error: err.message });
  }
};

const createLoan = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const {
      name,
      lender = "",
      category = "Other",
      principal,
      interestRate = 0,
      tenureMonths = 12,
      emiAmount,
      startDate,
      status = "Active",
      notes = "",
      generateSchedule = true,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Loan name is required" });
    }
    const parsedPrincipal = Number(principal);
    if (!parsedPrincipal || parsedPrincipal <= 0) {
      return res.status(400).json({ message: "Principal must be greater than 0" });
    }

    const parsedRate = Number(interestRate) || 0;
    const parsedTenure = Math.max(1, Math.round(Number(tenureMonths) || 12));
    const computedEmi =
      Number(emiAmount) > 0
        ? round2(emiAmount)
        : calculateEmi(parsedPrincipal, parsedRate, parsedTenure);

    const loan = await Loan.create({
      userEmail,
      name: String(name).trim(),
      lender: String(lender).trim(),
      category,
      principal: parsedPrincipal,
      interestRate: parsedRate,
      tenureMonths: parsedTenure,
      emiAmount: computedEmi,
      startDate: startDate ? new Date(startDate) : new Date(),
      status,
      notes,
    });

    if (generateSchedule) {
      const schedule = buildSchedule({
        userEmail,
        loanId: loan._id,
        principal: parsedPrincipal,
        annualRate: parsedRate,
        tenureMonths: parsedTenure,
        emiAmount: computedEmi,
        startDate: loan.startDate,
      });
      if (schedule.length > 0) {
        await Installment.insertMany(schedule);
      }
    }

    res.status(201).json({ message: "Loan added successfully!", data: loan });
  } catch (err) {
    console.error("createLoan error:", err);
    res.status(500).json({ message: "Failed to create loan", error: err.message });
  }
};

const updateLoan = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { id } = req.params;
    const { name, lender, category, principal, interestRate, tenureMonths, emiAmount, startDate, status, notes } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (lender !== undefined) updates.lender = String(lender).trim();
    if (category !== undefined) updates.category = category;
    if (principal !== undefined) updates.principal = Number(principal) || 0;
    if (interestRate !== undefined) updates.interestRate = Number(interestRate) || 0;
    if (tenureMonths !== undefined) updates.tenureMonths = Math.max(1, Math.round(Number(tenureMonths) || 1));
    if (emiAmount !== undefined) updates.emiAmount = Number(emiAmount) || 0;
    if (startDate !== undefined) updates.startDate = new Date(startDate);
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    const updated = await Loan.findOneAndUpdate(
      { _id: id, userEmail },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Loan not found" });
    }

    res.status(200).json({ message: "Loan updated successfully!", data: updated });
  } catch (err) {
    console.error("updateLoan error:", err);
    res.status(500).json({ message: "Failed to update loan", error: err.message });
  }
};

const deleteLoan = async (req, res) => {
  try {
    const allowed = await requireSecurityPin(req, res);
    if (!allowed) return;
    const userEmail = req.user.email;
    const { id } = req.params;
    const deleted = await Loan.findOneAndDelete({ _id: id, userEmail });
    if (!deleted) {
      return res.status(404).json({ message: "Loan not found" });
    }
    await Installment.deleteMany({ loanId: id });
    res.status(200).json({ message: "Loan deleted successfully!" });
  } catch (err) {
    console.error("deleteLoan error:", err);
    res.status(500).json({ message: "Failed to delete loan", error: err.message });
  }
};

const addLoanInstallment = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { id } = req.params;
    const loan = await Loan.findOne({ _id: id, userEmail });
    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    const { installmentNo, dueDate, EMI, principle, interest, balance, status = "Pending", remark = "" } = req.body;
    const existingCount = await Installment.countDocuments({ loanId: id });

    const row = await Installment.create({
      userEmail,
      loanId: id,
      installmentNo: installmentNo !== undefined && installmentNo !== "" ? Number(installmentNo) : existingCount + 1,
      dueDate: dueDate ? new Date(dueDate) : new Date(),
      EMI: Number(EMI) || 0,
      principle: Number(principle) || 0,
      interest: Number(interest) || 0,
      balance: Number(balance) || 0,
      status,
      paidDate: status === "Paid" ? new Date() : undefined,
      remark,
    });

    res.status(201).json({ message: "Installment added successfully!", data: row });
  } catch (err) {
    console.error("addLoanInstallment error:", err);
    res.status(500).json({ message: "Failed to add installment", error: err.message });
  }
};

const updateInstallment = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { id } = req.params;
    const existing = await Installment.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Installment not found" });
    }
    if (existing.userEmail && existing.userEmail !== userEmail) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { installmentNo, dueDate, EMI, principle, interest, balance, status, remark, paidDate } = req.body;
    const updates = {};
    if (installmentNo !== undefined) updates.installmentNo = Number(installmentNo);
    if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;
    if (EMI !== undefined) updates.EMI = Number(EMI) || 0;
    if (principle !== undefined) updates.principle = Number(principle) || 0;
    if (interest !== undefined) updates.interest = Number(interest) || 0;
    if (balance !== undefined) updates.balance = Number(balance) || 0;
    if (remark !== undefined) updates.remark = remark;
    if (status !== undefined) {
      updates.status = status;
      updates.paidDate = status === "Paid" ? (paidDate ? new Date(paidDate) : new Date()) : null;
    }

    const updated = await Installment.findByIdAndUpdate(id, { $set: updates }, { new: true });
    res.status(200).json({ message: "Installment updated successfully!", data: updated });
  } catch (err) {
    console.error("updateInstallment error:", err);
    res.status(500).json({ message: "Failed to update installment", error: err.message });
  }
};

const deleteInstallment = async (req, res) => {
  try {
    const allowed = await requireSecurityPin(req, res);
    if (!allowed) return;
    const userEmail = req.user.email;
    const { id } = req.params;
    const existing = await Installment.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Installment not found" });
    }
    if (existing.userEmail && existing.userEmail !== userEmail) {
      return res.status(403).json({ message: "Not authorized" });
    }
    await Installment.findByIdAndDelete(id);
    res.status(200).json({ message: "Installment deleted successfully!" });
  } catch (err) {
    console.error("deleteInstallment error:", err);
    res.status(500).json({ message: "Failed to delete installment", error: err.message });
  }
};

module.exports = {
  getLoans,
  createLoan,
  updateLoan,
  deleteLoan,
  addLoanInstallment,
  updateInstallment,
  deleteInstallment,
};
