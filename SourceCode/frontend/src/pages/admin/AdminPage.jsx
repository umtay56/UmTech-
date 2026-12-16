import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Box, Paper, Tab, Tabs } from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PageTitle from '../../components/PageTitle';
import OverviewTab from './OverviewTab';
import AddProductTab from './AddProductTab';
import StockTab from './StockTab';
import MessagesTab from './MessagesTab';
import OrdersTab from './OrdersTab';
import { api } from '../../api/client';

const TABS = ['overview', 'add-product', 'stock', 'messages', 'orders'];

/** Admin panel. The selected tab is kept in the URL (?tab=stock) so refresh keeps it. */
export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'overview';
  const [unanswered, setUnanswered] = useState(0);

  const refreshUnanswered = useCallback(() => {
    api.get('/api/admin/questions?filter=UNANSWERED&size=1')
      .then((page) => setUnanswered(page.totalElements))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshUnanswered();
  }, [refreshUnanswered]);

  return (
    <>
      <PageTitle title="Admin panel" subtitle="Manage products, stock, customer messages and orders" />
      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setParams({ tab: value })}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label="Admin sections"
        >
          <Tab value="overview" label="Overview" icon={<DashboardOutlinedIcon />} iconPosition="start" />
          <Tab value="add-product" label="Add product" icon={<AddBoxOutlinedIcon />} iconPosition="start" />
          <Tab value="stock" label="Products & stock" icon={<Inventory2OutlinedIcon />} iconPosition="start" />
          <Tab
            value="messages"
            iconPosition="start"
            icon={<QuestionAnswerOutlinedIcon />}
            label={
              <Badge badgeContent={unanswered} color="error" sx={{ '& .MuiBadge-badge': { right: -14 } }}>
                Messages
              </Badge>
            }
          />
          <Tab value="orders" label="Orders" icon={<ReceiptLongOutlinedIcon />} iconPosition="start" />
        </Tabs>
      </Paper>
      <Box role="tabpanel">
        {tab === 'overview' && <OverviewTab onOpen={(value) => setParams({ tab: value })} />}
        {tab === 'add-product' && <AddProductTab />}
        {tab === 'stock' && <StockTab />}
        {tab === 'messages' && <MessagesTab onAnswered={refreshUnanswered} />}
        {tab === 'orders' && <OrdersTab />}
      </Box>
    </>
  );
}
