import prisma from "../config/db.config.js";

// CREATE: Only for Students
export const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const complaint = await prisma.complaint.create({
      data: {
        title,
        description,
        category,
        studentId: req.user.id,
      },
    });
    res.status(201).json({ success: true, complaint });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET: Logic depends on the role inside the token
export const getComplaints = async (req, res) => {
  const { role, category, id } = req.user;

  try {
    let complaints;

    if (role === "ADMIN") {
      // Admin sees everything
      complaints = await prisma.complaint.findMany({
        orderBy: { createdAt: "desc" },
      });
    } else if (role === "STAFF") {
      // Staff only sees their department (IT, HOSTEL, etc.)
      complaints = await prisma.complaint.findMany({
        where: { category: category },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // Student only sees their own reported issues
      complaints = await prisma.complaint.findMany({
        where: { studentId: id },
        orderBy: { createdAt: "desc" },
      });
    }

    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATUS: Staff (restricted by category) or Admin (unrestricted)
export const updateStatus = async (req, res) => {
  const { complaintId } = req.params;
  const { status } = req.body;
  const { role, category } = req.user;

  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });
    if (!complaint)
      return res.status(404).json({ message: "Complaint not found" });

    // Extra Check: Staff can only update if the category matches
    if (role === "STAFF" && complaint.category !== category) {
      return res
        .status(403)
        .json({ message: "You can only resolve issues in your category" });
    }

    const updated = await prisma.complaint.update({
      where: { id: complaintId },
      data: { status },
    });

    res.json({ success: true, updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
