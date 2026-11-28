export const confirmDeletePlan = (examName) =>
  window.confirm(
    `Delete the study plan "${examName}"?\n\nThis permanently removes the plan, all its study sessions, their notes and logged study time. Your quiz results are kept.`
  );
