// @ts-nocheck
import { type BannerEditorProps } from './banner-editor.logic';
import './banner-editor.module.css';

export default function BannerEditor({
  setBusy,
  section,
  tab,
  Field,
  draft,
  patch,
  picture,
  setError,
}: BannerEditorProps) {
  return (
    <>
      {section === 'banners' && tab === 'main' && (
        <>
          <Field title="Название *">
            <input
              className="awFormFieldsInput12"
              required
              maxLength={200}
              value={draft.name || ''}
              onChange={(event) => patch({ name: event.target.value })}
            />
          </Field>
          <Field title="Изображение баннера">
            <input
              className="awFormFieldsInput13"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={async (event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                if (file) {
                  setBusy(true);
                  try {
                    patch({ image: await picture(file) });
                  } catch (e) {
                    setError(e.message);
                  } finally {
                    setBusy(false);
                    input.value = '';
                  }
                }
              }}
            />
          </Field>
          {draft.image && <img className="workspaceBannerPreview" src={draft.image} alt={draft.name} />}
          <Field title="Ссылка при нажатии">
            <input
              className="awFormFieldsInput14"
              value={draft.linkUrl || ''}
              placeholder="/catalog или https://…"
              onChange={(event) => patch({ linkUrl: event.target.value })}
            />
          </Field>
          <Field title="Порядок показа">
            <input
              className="awFormFieldsInput15"
              type="number"
              min="0"
              step="1"
              value={draft.sortOrder ?? 0}
              onChange={(event) => patch({ sortOrder: Number(event.target.value) })}
            />
          </Field>
          <label className="workspaceCheck">
            <input
              className="awCheckInput8"
              type="checkbox"
              checked={!!draft.visible}
              onChange={(event) => patch({ visible: event.target.checked })}
            />
            Показывать баннер на сайте
          </label>
        </>
      )}
    </>
  );
}
