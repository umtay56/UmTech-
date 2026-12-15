import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Button, Stack } from '@mui/material';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';
import { QuestionItem } from '../components/QuestionsSection';
import { api } from '../api/client';

export default function MyQuestionsPage() {
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/questions/mine').then(setQuestions).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!questions) return <Loading />;

  const answered = questions.filter((q) => q.answer).length;

  return (
    <>
      <PageTitle
        title="My questions"
        subtitle={questions.length ? `${answered} of ${questions.length} answered` : undefined}
      />
      {questions.length === 0 ? (
        <EmptyState icon={QuestionAnswerOutlinedIcon} title="You have not asked any questions"
          text="You can ask about any product on its page."
          action={<Button variant="contained" component={RouterLink} to="/products">Browse products</Button>} />
      ) : (
        <Stack spacing={2}>
          {questions.map((q) => (
            <QuestionItem key={q.id} question={q} showProduct />
          ))}
        </Stack>
      )}
    </>
  );
}
