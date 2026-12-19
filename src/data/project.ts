import {
  ClipboardList, Code2, Zap, Camera, FileText, Presentation,
  PenTool, Laptop, Bug, FolderArchive, NotebookPen, Mic,
  type LucideIcon,
} from 'lucide-react'

export type StepId = 'plan' | 'build' | 'break' | 'evidence' | 'explain' | 'present'

export interface Step {
  id: StepId
  num: number
  en: string
  ar: string
  goal: string
  icon: LucideIcon
  color: string // tailwind-compatible hex
}

export const STEPS: Step[] = [
  { id: 'plan', num: 1, en: 'Plan', ar: 'خطّط', goal: 'افهم المطلوب، وزّع الأدوار، وارسم النظام.', icon: ClipboardList, color: '#6d5dfc' },
  { id: 'build', num: 2, en: 'Build', ar: 'ابنِ', goal: 'اكتب الكود ببيانات تجريبية.', icon: Code2, color: '#4fb6f5' },
  { id: 'break', num: 3, en: 'Break It', ar: 'اختبر الفشل', goal: 'أدخل عطلاً وشاهد ماذا يحدث.', icon: Zap, color: '#ffb03a' },
  { id: 'evidence', num: 4, en: 'Record Evidence', ar: 'وثّق الدليل', goal: 'احفظ السجلات والصور وجدول قبل/بعد.', icon: Camera, color: '#34c995' },
  { id: 'explain', num: 5, en: 'Explain', ar: 'اشرح', goal: 'تقرير صفحة واحدة بمصطلحات المقرر.', icon: FileText, color: '#7a52a8' },
  { id: 'present', num: 6, en: 'Present', ar: 'اعرض', goal: 'عرض 5 دقائق + أسئلة، ويتكلم كل عضو.', icon: Presentation, color: '#f2545b' },
]

export interface Task { id: string; step: StepId; text: string; evidence?: boolean }

export const TASKS: Task[] = [
  { id: 'p1', step: 'plan', text: 'قراءة بطاقة المشروع وفهم المطلوب' },
  { id: 'p2', step: 'plan', text: 'توزيع الأدوار على أعضاء الفريق' },
  { id: 'p3', step: 'plan', text: 'رسم مخطط النظام: قائد + تابعان' },

  { id: 'b1', step: 'build', text: 'تجهيز Python Notebook أو Docker' },
  { id: 'b2', step: 'build', text: 'إنشاء بيانات درجات تجريبية' },
  { id: 'b3', step: 'build', text: 'برمجة القائد ونسخ الكتابات للتابعين' },
  { id: 'b4', step: 'build', text: 'تجربة كتابة وقراءة بدون أعطال' },

  { id: 'k1', step: 'break', text: 'إضافة تأخير (Lag) لأحد التابعين' },
  { id: 'k2', step: 'break', text: 'إظهار قراءة قديمة (Stale Read)' },
  { id: 'k3', step: 'break', text: 'تطبيق Read-Your-Writes وإعادة الاختبار' },

  { id: 'e1', step: 'evidence', text: 'حفظ سجل القراءة والكتابة مع التأخير', evidence: true },
  { id: 'e2', step: 'evidence', text: 'لقطات شاشة قبل وبعد الإصلاح', evidence: true },
  { id: 'e3', step: 'evidence', text: 'جدول قبل / بعد', evidence: true },

  { id: 'x1', step: 'explain', text: 'كتابة الأسئلة الأربعة في التقرير' },
  { id: 'x2', step: 'explain', text: 'التقرير لا يتجاوز صفحة واحدة' },
  { id: 'x3', step: 'explain', text: 'مراجعة صحة المصطلحات' },

  { id: 'r1', step: 'present', text: 'تجهيز عرض حي (Demo) مدته 5 دقائق' },
  { id: 'r2', step: 'present', text: 'لكل عضو جزء يتكلم فيه' },
  { id: 'r3', step: 'present', text: 'بروفة كاملة مع المؤقت' },
  { id: 'r4', step: 'present', text: 'تجهيز إجابات للأسئلة المتوقعة' },
]

export interface Role {
  id: string; en: string; ar: string; icon: LucideIcon; color: string; steps: StepId[]; does: string[]
}

export const ROLES: Role[] = [
  { id: 'designer', en: 'System Designer', ar: 'مصمم النظام', icon: PenTool, color: '#6d5dfc', steps: ['plan'], does: ['يرسم المخطط', 'يحدد المتطلبات'] },
  { id: 'developer', en: 'Developer', ar: 'المبرمج', icon: Laptop, color: '#4fb6f5', steps: ['build'], does: ['يكتب كود القائد والتابعين', 'يجهز البيانات التجريبية'] },
  { id: 'tester', en: 'Failure Tester', ar: 'مختبر الأعطال', icon: Bug, color: '#ffb03a', steps: ['break'], does: ['يضيف التأخير', 'يُظهر القراءة القديمة'] },
  { id: 'evidence', en: 'Evidence Keeper', ar: 'موثّق الأدلة', icon: FolderArchive, color: '#34c995', steps: ['evidence'], does: ['يحفظ السجلات واللقطات', 'يجهز جدول قبل/بعد'] },
  { id: 'writer', en: 'Report Writer', ar: 'كاتب التقرير', icon: NotebookPen, color: '#7a52a8', steps: ['explain'], does: ['يكتب تقرير الصفحة الواحدة', 'يراجع المصطلحات'] },
  { id: 'presenter', en: 'Demo Lead', ar: 'قائد العرض', icon: Mic, color: '#f2545b', steps: ['present'], does: ['ينظم العرض والوقت', 'يوزع الأجزاء على الفريق'] },
]

export interface Criterion { id: string; en: string; ar: string; marks: number; color: string; step: StepId; how: string[] }

export const RUBRIC: Criterion[] = [
  { id: 'design', en: 'System Design & Diagram', ar: 'التصميم والمخطط', marks: 4, color: '#3f6aa6', step: 'plan', how: ['مخطط واضح: قائد ← تابعان', 'اتجاه نسخ البيانات ظاهر'] },
  { id: 'build', en: 'Working Build', ar: 'التنفيذ يعمل', marks: 5, color: '#3f8f7a', step: 'build', how: ['الكتابة على القائد تصل للتابعين', 'يعمل أمام المقيّم بدون أخطاء'] },
  { id: 'failure', en: 'Failure Test & Evidence', ar: 'اختبار الفشل والدليل', marks: 4, color: '#c06d38', step: 'break', how: ['قراءة قديمة ظاهرة بسبب التأخير', 'سجل + لقطات + جدول قبل/بعد'] },
  { id: 'report', en: 'Report: Correct Concepts', ar: 'التقرير وصحة المفاهيم', marks: 4, color: '#7a52a8', step: 'explain', how: ['ماذا حدث ولماذا', 'مصطلحات المقرر صحيحة'] },
  { id: 'present', en: 'Presentation & Teamwork', ar: 'العرض والعمل الجماعي', marks: 3, color: '#b2474a', step: 'present', how: ['5 دقائق + أسئلة', 'كل عضو يتكلم — درجة فردية'] },
]

export const PROJECT_CARD = {
  number: 3,
  en: 'Replicated Grades Store',
  ar: 'مخزن درجات مُكرَّر',
  brief: 'One leader, two followers. Add lag, show a stale read, then fix it with read-your-writes.',
  evidence: 'Read/write trace with lag',
  classes: 'Classes 21–24',
  groups: ['301-G3', '302-G4', '303-G5'],
}
