/**
 * Normalizes GET /api/routine-hub/today payload into a flat list of today's
 * scheduled steps across Skincare, Haircare, and Custom tracked routines.
 */
export function flattenTodayRoutines(todayPayload) {
  if (!todayPayload || typeof todayPayload !== 'object') return [];

  if (Array.isArray(todayPayload.items)) {
    return todayPayload.items;
  }

  const routines = Array.isArray(todayPayload.activeRoutines)
    ? todayPayload.activeRoutines
    : [];

  const rows = [];
  for (const routine of routines) {
    const routineType = routine?.type || routine?.routineType || 'custom';
    const steps = Array.isArray(routine?.steps) ? routine.steps : [];
    for (const step of steps) {
      rows.push({
        routineId: routine.routineId || routine.id,
        routineTitle: routine.name || routine.title || 'Routine',
        routineType,
        timeOfDay: step.timeOfDay || routine.timeOfDay || '',
        preferredTime: routine.preferredTime || '',
        stepId: step.stepId,
        stepTitle: step.title || step.stepTitle || 'Care step',
        category: step.category || '',
        status: step.status || 'pending',
        completed: step.status === 'completed',
      });
    }
  }
  return rows;
}
