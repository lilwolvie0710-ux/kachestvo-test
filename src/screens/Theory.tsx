import { useI18n } from '../i18n';
import { navigate } from '../router';
import { Screen } from '../components/Layout';
import { TheoryContent, TheoryTopicList } from '../components/Theory';

export function TheoryScreen({ topicId }: { topicId: number | null }) {
  const { t } = useI18n();
  if (topicId === null) {
    return (
      <Screen title={t('theory')}>
        <p className="muted small">{t('theoryIntro')}</p>
        <TheoryTopicList onOpen={(id) => navigate(`/theory/${id}`)} />
      </Screen>
    );
  }
  return (
    <Screen
      title={`${t('theory')} · ${topicId}`}
      back="/theory"
      bottom={
        <button className="btn primary" onClick={() => navigate(`/training?topic=${topicId}`)}>
          📝 {t('trainTopic')}
        </button>
      }
    >
      <TheoryContent topicId={topicId} />
    </Screen>
  );
}
