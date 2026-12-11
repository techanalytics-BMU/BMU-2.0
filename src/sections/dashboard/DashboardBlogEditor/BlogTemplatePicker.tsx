import { blogTemplates, type BlogTemplate } from '@/data/dashboard/blogTemplates';
import { dashboardBlogEditor } from '@/data/dashboard/dashboardBlogEditor';
import styles from './DashboardBlogEditor.module.css';

type Props = {
  adding: boolean; // the post has text already – the template's blocks go under it
  onPick: (template: BlogTemplate) => void;
};

// "Choose a template": one card per blog template (Standard, Query Fan Out, LLM Structure). Shown
// first on a new post, and by the "Template" button on a draft.
export default function BlogTemplatePicker({ adding, onPick }: Props) {
  const t = dashboardBlogEditor.templates;
  return (
    <section className={styles.templates} aria-labelledby="template-heading">
      <h2 id="template-heading" className={styles.sectionTitle}>
        {t.heading}
      </h2>
      <p className={styles.hint}>{adding ? t.textAdding : t.text}</p>
      <div className={styles.templateGrid}>
        {blogTemplates.map((template) => (
          <button key={template.id} type="button" className={styles.template} onClick={() => onPick(template)}>
            <span className={styles.templateName}>{template.name}</span>
            <span className={styles.hint}>
              {adding && !template.blocks.length ? t.keep : template.description}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
