export const CATEGORIES = [
  'Road Damage', 'Garbage and Sanitation', 'Water Supply',
  'Drainage and Sewerage', 'Streetlight', 'Other Infrastructure',
];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'];

// Must match Complaint.ALLOWED_TRANSITIONS in the backend (the backend is the real authority)
export const ALLOWED_TRANSITIONS = {
  'Submitted': ['Under Review', 'In Progress', 'Resolved'],
  'Under Review': ['In Progress', 'Resolved'],
  'In Progress': ['Under Review', 'Resolved'],
  'Resolved': ['In Progress', 'Closed'],
  'Closed': [],
};

export const PRIORITY_COLORS = { Low: '#16a34a', Medium: '#eab308', High: '#f97316', Critical: '#dc2626' };
export const STATUS_COLORS = {
  'Submitted': '#64748b', 'Under Review': '#2563eb', 'In Progress': '#f59e0b', 'Resolved': '#16a34a', 'Closed': '#0f172a',
};
