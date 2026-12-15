import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import EmptyState from '../components/EmptyState';
import PageTitle from '../components/PageTitle';

export default function NotFoundPage() {
  return (
    <>
      <PageTitle title="Page not found" />
      <EmptyState icon={SearchOffIcon} title="We could not find this page"
        action={<Button variant="contained" component={RouterLink} to="/">Back to home</Button>} />
    </>
  );
}
