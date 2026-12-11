import type { CMatch, MatchInfo, Student } from '../types/skillswap';

export function deriveNumericId(uid: string): number {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 899999;
  }
  return Math.abs(hash) + 100000;
}

export function splitSkills(raw: string): string[] {
  return String(raw || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeSkill(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function countOverlap(first: string[], second: string[]): string[] {
  const secondSet = new Set(second.map(normalizeSkill));
  const seen = new Set<string>();
  const matched: string[] = [];

  for (const item of first) {
    const key = normalizeSkill(item);
    if (key && secondSet.has(key) && !seen.has(key)) {
      seen.add(key);
      matched.push(item);
    }
  }
  return matched;
}

export function computeMatchInfo(
  me: Student | undefined,
  other: Student,
  cMatches: CMatch[]
): MatchInfo {
  if (!me || me.uid === other.uid) {
    return {
      score: 0,
      reciprocal: false,
      canTeach: [],
      canLearn: [],
      fromC: false,
    };
  }

  const fromC = cMatches.find(
    (m) => (m.a === me.id && m.b === other.id) || (m.a === other.id && m.b === me.id)
  );

  if (fromC) {
    const isFirst = fromC.a === me.id;
    return {
      score: fromC.score,
      reciprocal: fromC.reciprocal,
      canTeach: isFirst ? fromC.canTeach : fromC.canLearn,
      canLearn: isFirst ? fromC.canLearn : fromC.canTeach,
      fromC: true,
    };
  }

  const canTeach = countOverlap(splitSkills(me.teach), splitSkills(other.learn));
  const canLearn = countOverlap(splitSkills(me.learn), splitSkills(other.teach));

  return {
    score: canTeach.length + canLearn.length,
    reciprocal: canTeach.length > 0 && canLearn.length > 0,
    canTeach,
    canLearn,
    fromC: false,
  };
}

export function serializeStudentsForC(students: Student[]): string {
  const sanitize = (value: string | number): string =>
    String(value ?? '').replace(/[|\r\n]/g, ' ').trim();

  return (
    students
      .map((s) =>
        [s.id, sanitize(s.name), sanitize(s.email), sanitize(s.teach), sanitize(s.learn)].join('|')
      )
      .join('\n') + '\n'
  );
}

export function parseMatchesFromC(text: string): CMatch[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line): CMatch | null => {
      const parts = line.split('|');
      if (parts.length < 7) return null;
      const a = Number(parts[0]);
      const b = Number(parts[1]);
      const score = Number(parts[2]);
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(score)) {
        return null;
      }
      return {
        a,
        b,
        score,
        reciprocal: parts[3] === '1',
        canTeach: parts[4] ? parts[4].split(',').map((s) => s.trim()).filter(Boolean) : [],
        canLearn: parts[5] ? parts[5].split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
    })
    .filter((item): item is CMatch => item !== null);
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const MAIN_C_SOURCE = `#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <ctype.h>

/* SkillSwap Option A: read students.txt and write matches.txt. */
#define MAX_STUDENTS 100
#define LINE_SIZE 1200

typedef struct {
    int id;
    char name[100];
    char email[120];
    char teach[300];
    char learn[300];
} Student;

void trim(char *s) {
    int n = (int)strlen(s);
    while (n > 0 && (s[n-1] == '\\n' || s[n-1] == '\\r' || isspace((unsigned char)s[n-1]))) s[--n] = '\\0';
    int start = 0;
    while (s[start] && isspace((unsigned char)s[start])) start++;
    if (start > 0) memmove(s, s + start, strlen(s + start) + 1);
}

void lower_copy(char *out, const char *in) {
    int i;
    for (i = 0; in[i] && i < 299; i++) out[i] = (char)tolower((unsigned char)in[i]);
    out[i] = '\\0';
    trim(out);
}

int has_skill(const char *list, const char *skill) {
    char copy[300], wanted[300];
    char *start, *comma;
    strncpy(copy, list, sizeof(copy)-1); copy[sizeof(copy)-1] = '\\0';
    lower_copy(wanted, skill);
    start = copy;
    while (*start) {
        char item[100], normalized[300];
        comma = strchr(start, ',');
        if (comma) *comma = '\\0';
        snprintf(item, sizeof(item), "%s", start);
        trim(item);
        lower_copy(normalized, item);
        if (strcmp(normalized, wanted) == 0) return 1;
        if (!comma) break;
        start = comma + 1;
    }
    return 0;
}

int count_overlap(const char *first, const char *second, char *matched, size_t cap) {
    char copy[300], *start, *comma;
    int count = 0;
    matched[0] = '\\0';
    strncpy(copy, first, sizeof(copy)-1); copy[sizeof(copy)-1] = '\\0';
    start = copy;
    while (*start) {
        char item[100];
        comma = strchr(start, ',');
        if (comma) *comma = '\\0';
        snprintf(item, sizeof(item), "%s", start);
        trim(item);
        if (item[0] && has_skill(second, item)) {
            if (count > 0) strncat(matched, ",", cap - strlen(matched) - 1);
            strncat(matched, item, cap - strlen(matched) - 1);
            count++;
        }
        if (!comma) break;
        start = comma + 1;
    }
    return count;
}

int main(void) {
    Student students[MAX_STUDENTS];
    int count = 0, i, j;
    char line[LINE_SIZE];
    FILE *in = fopen("students.txt", "r");
    FILE *out;
    if (!in) {
        printf("Could not find students.txt. Export it from the website and put it beside skillswap.exe.\\n");
        printf("Press Enter to exit..."); getchar(); return 1;
    }
    while (fgets(line, sizeof(line), in) && count < MAX_STUDENTS) {
        char *fields[5]; int k = 0;
        trim(line); if (!line[0]) continue;
        fields[k++] = line;
        for (char *p = line; *p && k < 5; p++) if (*p == '|') { *p = '\\0'; fields[k++] = p + 1; }
        if (k < 5) { printf("Skipping a bad line in students.txt.\\n"); continue; }
        students[count].id = atoi(fields[0]);
        snprintf(students[count].name, sizeof(students[count].name), "%s", fields[1]);
        snprintf(students[count].email, sizeof(students[count].email), "%s", fields[2]);
        snprintf(students[count].teach, sizeof(students[count].teach), "%s", fields[3]);
        snprintf(students[count].learn, sizeof(students[count].learn), "%s", fields[4]);
        count++;
    }
    fclose(in);
    if (count < 2) {
        printf("Add at least two profiles on the website, export again, and run this program.\\n");
        printf("Press Enter to exit..."); getchar(); return 1;
    }
    out = fopen("matches.txt", "w");
    if (!out) { printf("Could not create matches.txt. Check folder permissions.\\n"); printf("Press Enter to exit..."); getchar(); return 1; }
    fprintf(out, "# id1|id2|score|reciprocal(1=yes)|skills_id1_can_teach|skills_id1_can_learn\\n");
    printf("SkillSwap C matcher\\n-------------------\\n");
    for (i = 0; i < count; i++) {
        for (j = i + 1; j < count; j++) {
            char teach[300], learn[300];
            int a = count_overlap(students[i].teach, students[j].learn, teach, sizeof(teach));
            int b = count_overlap(students[i].learn, students[j].teach, learn, sizeof(learn));
            int score = a + b;
            if (score > 0) {
                fprintf(out, "%d|%d|%d|%d|%s|%s|\\n", students[i].id, students[j].id, score, (a > 0 && b > 0) ? 1 : 0, teach, learn);
                printf("%s <-> %s : %d skill match(es)\\n", students[i].name, students[j].name, score);
            }
        }
    }
    fclose(out);
    printf("\\nDone! Results saved in matches.txt.\\n");
    printf("Return to the website and click 'Load C results' to show C results.\\n");
    printf("Press Enter to exit..."); getchar();
    return 0;
}
`;
