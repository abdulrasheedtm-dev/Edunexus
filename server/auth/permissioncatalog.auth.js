const PERMISSIONS = {
  STUDENT: {
    READ: "student.read",
    CREATE: "student.create",
    UPDATE: "student.update",
  },
  TEACHER: {
    READ: "teacher.read",
    CREATE: "teacher.create",
    UPDATE: "teacher.update",
  },
  STAFF: {
    READ: "staff.read",
    CREATE: "staff.create",
    UPDATE: "staff.update",
  },
  MARKS: {
    READ: "marks.read",
    CREATE: "marks.create",
    UPDATE: "marks.update",
  },
  ATTENDANCE: {
    READ: "attendance.read",
    MARK: "attendance.mark",
    UPDATE: "attendance.update",
  },
  ASSIGNMENT: {
    READ: "assignment.read",
    CREATE: "assignment.create",
    UPDATE: "assignment.update",
  },
  TEACHER_ASSIGNMENT: {
    READ: "teacher_assignment.read",
    CREATE: "teacher_assignment.create",
    UPDATE: "teacher_assignment.update",
  },
  INSTITUTE: {
    READ: "institute.read",
    UPDATE: "institute.update",
  },
  DEPARTMENT: {
    READ: "department.read",
    CREATE: "department.create",
    UPDATE: "department.update",
  },
  CLASS: {
    READ: "class.read",
    CREATE: "class.create",
    UPDATE: "class.update",
  },
  SUBJECT: {
    READ: "subject.read",
    CREATE: "subject.create",
    UPDATE: "subject.update",
  },
  ACADEMIC_YEAR: {
    READ: "academic_year.read",
    CREATE: "academic_year.create",
    UPDATE: "academic_year.update",
  },
  FEE_STRUCTURE: {
    READ: "fee_structure.read",
    CREATE: "fee_structure.create",
    UPDATE: "fee_structure.update",
  },
  FEE_OBLIGATION: {
    READ: "fee_obligation.read",
    CREATE: "fee_obligation.create",
    UPDATE: "fee_obligation.update",
  },
  PAYMENT: {
    READ: "payment.read",
    CREATE: "payment.create",
    UPDATE: "payment.update",
  },
  RECEIPT: {
    READ: "receipt.read",
    CREATE: "receipt.create",
  },
  NOTICE: {
    READ: "notice.read",
    CREATE: "notice.create",
    UPDATE: "notice.update",
  },
  ROLE: {
    READ: "role.read",
    ASSIGN: "role.assign",
  },
  AUDIT: {
    READ: "audit.read",
  },
};
module.exports = PERMISSIONS;
