import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Alert, Avatar, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';
import { formatDate } from '../utils/format';

/** Product page Q&A: everyone can read, signed-in customers can ask, admins answer in the admin panel. */
export default function QuestionsSection({ productId }) {
  const { isLoggedIn } = useAuth();
  const notify = useNotify();
  const location = useLocation();
  const [questions, setQuestions] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    api.get(`/api/products/${productId}/questions`).then(setQuestions).catch(() => setQuestions([]));
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      await api.post(`/api/products/${productId}/questions`, { question: text.trim() });
      setText('');
      notify('Your question was sent. We will answer it soon.');
      load();
    } catch (e) {
      setError(e.fieldErrors?.question ? `Question ${e.fieldErrors.question}` : e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="section" aria-labelledby="qa-title">
      <Typography id="qa-title" variant="h5" component="h2" sx={{ mb: 2 }}>
        Questions &amp; answers ({questions.length})
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        {isLoggedIn ? (
          <Box component="form" onSubmit={submit}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Ask about this product"
              placeholder="e.g. Does this screen come with the frame?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
              helperText={`${text.length}/1000`}
            />
            {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
            <Button type="submit" variant="contained" endIcon={<SendIcon />} sx={{ mt: 1 }}
              disabled={sending || text.trim().length < 5}>
              Send question
            </Button>
          </Box>
        ) : (
          <Stack sx={{ alignItems: { sm: 'center' } }} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Typography color="text.secondary" sx={{ flex: 1 }}>Have a question about this product?</Typography>
            <Button variant="outlined" component={RouterLink} to="/login" state={{ from: location.pathname }}>
              Sign in to ask
            </Button>
          </Stack>
        )}
      </Paper>

      {questions.length === 0 ? (
        <Typography color="text.secondary">No questions yet. Be the first to ask.</Typography>
      ) : (
        <Stack spacing={2}>
          {questions.map((q) => (
            <QuestionItem key={q.id} question={q} />
          ))}
        </Stack>
      )}
    </Box>
  );
}

/** One question with its answer. Also used on the "My questions" page. */
export function QuestionItem({ question, showProduct = false }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      {showProduct && (
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          <Box component={RouterLink} to={`/products/${question.productId}`} sx={{ color: 'secondary.main' }}>
            {question.productName}
          </Box>
        </Typography>
      )}
      <Stack direction="row" spacing={1.5}>
        <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>{question.askedBy[0]}</Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography>{question.question}</Typography>
          <Typography variant="caption" color="text.secondary">
            {question.askedBy} · {formatDate(question.createdAt)}
          </Typography>
        </Box>
      </Stack>
      {question.answer ? (
        <Stack direction="row" spacing={1.5}
          sx={{ mt: 2, ml: { xs: 0, sm: 5 }, p: 1.5, bgcolor: '#EEF2FB', borderRadius: 2 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            <StorefrontIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography>{question.answer}</Typography>
            <Typography variant="caption" color="text.secondary">
              UmTech · {formatDate(question.answeredAt)}
            </Typography>
          </Box>
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary"
          sx={{ mt: 1.5, ml: { xs: 0, sm: 5 }, fontStyle: 'italic' }}>
          Waiting for an answer from UmTech.
        </Typography>
      )}
    </Paper>
  );
}
