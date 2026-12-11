import { ReportTargetType } from '@/generated/prisma/enums';

// * what a report or a sanction points to
export interface ReportTarget {
  targetType: ReportTargetType;
  targetId: string;
}
