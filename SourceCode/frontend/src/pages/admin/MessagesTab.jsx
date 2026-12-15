import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Pagination, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import MarkChatReadOutlinedIcon from '@mui/icons-material/MarkChatReadOutlined';
import SendIcon from '@mui/icons-material/Send';
import Loading from '../../components/Loading';
import EmptyState from '../../components/EmptyState';
import { api, query } from '../../api/client';
import { useNotify } from '../../context/NotificationContext';
import { formatDateTime } from '../../utils/format';

/** Admin tab "Messages": customer questions about products. Unanswered ones come first, oldest first. */
export default function MessagesTab({ onAnswered }) {
  const [filter, setFilter] = useState('UNANSWERED');
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    api.get(`/api/admin/questions${query({ filter, page, size: 10 })}`)
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [filter, page]);

  useEffect(load, [load]);

  const answered = () => {
    load();
    onAnswered();
  };

  return (
    <>
      <ToggleButtonGroup exclusive size="small" color="primary" value={filter} sx={{ mb: 2 }}
        onChange={(_, value) => { if (value) { setFilter(value); setPage(0); setResult(null); } }}>
        <ToggleButton value="UNANSWERED">Waiting for answer</ToggleButton>
        <ToggleButton value="ANSWERED">Answered</ToggleButton>
        <ToggleButton value="ALL">All</ToggleButton>
      </ToggleButtonGroup>

      {error && <Alert severity="error">{error}</Alert>}
      {!result && !error && <Loading />}
      {result && result.content.length === 0 && (
        <Paper variant="outlined">
          <EmptyState icon={MarkChatReadOutlinedIcon}
            title={filter === 'UNANSWERED' ? 'All questions are answered' : 'No questions yet'} />
        </Paper>
      )}
      {result && result.content.length > 0 && (
        <Stack spacing={2}>
          {result.content.map((q) => <QuestionCard key={q.id} question={q} onAnswered={answered} />)}
          {result.totalPages > 1 && (
            <Pagination sx={{ alignSelf: 'center' }} count={result.totalPages} page={page + 1}
              onChange={(_, value) => setPage(value - 1)} />
          )}
        </Stack>
      )}
    </>
  );
}

function QuestionCard({ question, onAnswered }) {
  const notify = useNotify();
  const [editing, setEditing] = useState(!question.answer);
  const [answer, setAnswer] = useState(question.answer ?? '');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.put(`/api/admin/questions/${question.id}/answer`, { answer: answer.trim() });
      notify('Answer published on the product page.');
      onAnswered();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderLeft: 4, borderLeftColor: question.answer ? 'success.main' : 'warning.main' }}>
      <Typography variant="subtitle2">
        <Box component={RouterLink} to={`/products/${question.productId}`} target="_blank" sx={{ color: 'secondary.main' }}>
          {question.productName}
        </Box>{' '}
        <Typography component="span" variant="caption" color="text.secondary">({question.productSku})</Typography>
      </Typography>
      <Typography sx={{ my: 1 }}>{question.question}</Typography>
      <Typography variant="caption" color="text.secondary">
        {question.askedBy} · {formatDateTime(question.createdAt)}
      </Typography>

      {editing ? (
        <Box sx={{ mt: 2 }}>
          <TextField fullWidth multiline minRows={2} label="Your answer" value={answer}
            onChange={(e) => setAnswer(e.target.value)} slotProps={{ htmlInput: { maxLength: 2000 } }} />
          {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            <Button variant="contained" endIcon={<SendIcon />} onClick={send} disabled={busy || !answer.trim()}>
              {question.answer ? 'Update answer' : 'Send answer'}
            </Button>
            {question.answer && <Button onClick={() => setEditing(false)}>Cancel</Button>}
          </Stack>
        </Box>
      ) : (
        <Box sx={{ mt: 2, p: 1.5, bgcolor: '#EEF2FB', borderRadius: 2 }}>
          <Typography>{question.answer}</Typography>
          <Stack sx={{ alignItems: 'center', justifyContent: 'space-between' }} direction="row">
            <Typography variant="caption" color="text.secondary">Answered {formatDateTime(question.answeredAt)}</Typography>
            <Button size="small" onClick={() => setEditing(true)}>Edit</Button>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
