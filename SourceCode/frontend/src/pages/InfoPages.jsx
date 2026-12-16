import { Link as RouterLink, NavLink } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Box, Link, List, ListItemButton, ListItemText, Paper, Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MailOutlineIcon from '@mui/icons-material/EmailOutlined';
import ScheduleIcon from '@mui/icons-material/Schedule';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PageTitle from '../components/PageTitle';

/** The help pages, in the order of the side menu and the footer. */
export const INFO_PAGES = [
  ['About us', '/about'],
  ['FAQ', '/faq'],
  ['Shipping & returns', '/shipping-returns'],
  ['Contact', '/contact'],
];

/** Shared frame: title, a side menu of all help pages (on desktop) and the text. */
function InfoLayout({ title, subtitle, children }) {
  return (
    <>
      <PageTitle title={title} subtitle={subtitle} />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '220px 1fr' }, alignItems: 'start' }}>
        <Paper variant="outlined" sx={{ display: { xs: 'none', md: 'block' }, borderRadius: 3 }}>
          <List component="nav" aria-label="Help pages" dense>
            {INFO_PAGES.map(([label, to]) => (
              <ListItemButton key={to} component={NavLink} to={to}
                sx={{ '&.active': { bgcolor: 'action.selected', fontWeight: 600 } }}>
                <ListItemText primary={label} />
              </ListItemButton>
            ))}
          </List>
        </Paper>
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>
          <Stack spacing={3}>{children}</Stack>
        </Paper>
      </Box>
    </>
  );
}

function Section({ title, children }) {
  return (
    <Box component="section">
      <Typography variant="h6" component="h2" gutterBottom>{title}</Typography>
      <Stack spacing={1.5} sx={{ color: 'text.secondary' }}>{children}</Stack>
    </Box>
  );
}

const P = (props) => <Typography variant="body1" {...props} />;
const To = ({ to, children }) => <Link component={RouterLink} to={to}>{children}</Link>;

export function AboutPage() {
  return (
    <InfoLayout title="About us" subtitle="The right part for your Galaxy, without the guesswork">
      <Section title="What we do">
        <P>
          UmTech sells spare parts and accessories for Samsung Galaxy phones and tablets: screens, batteries,
          back covers and frames, and also chargers, cables, cases, screen protectors and SmartTags.
        </P>
        <P>
          A part that does not fit is the most common problem when buying spare parts online. That is why the
          shop starts with your model: choose it once and you only see parts and accessories made for it.
        </P>
      </Section>
      <Section title="Original and compatible parts">
        <P>
          <b>Original Samsung</b> parts carry Samsung's own part number. <b>Compatible</b> parts (codes starting
          with UT-) are made by other manufacturers, cost less, and are checked by us before they are sold.
          Every product page shows which kind it is.
        </P>
      </Section>
      <Section title="An independent shop">
        <P>
          UmTech is not part of Samsung. Samsung and Galaxy are trademarks of Samsung Electronics Co., Ltd.
        </P>
      </Section>
    </InfoLayout>
  );
}

const FAQ = [
  ['How do I find parts for my phone?',
    <>Open <b>Spare parts</b> in the menu and pick your model, or type it in the search box on the home page.
      The model page lists only the parts that fit.</>],
  ['What is the difference between Original and Compatible parts?',
    <>Original parts come from Samsung and carry its part number. Compatible parts (UT- codes) are a cheaper
      alternative from other manufacturers. Use the <b>Part type</b> filter to see only one kind.</>],
  ['I am not sure a part fits. What can I do?',
    <>Ask on the product page. We answer there, so other customers can read it too, and you find the answer
      in <To to="/questions">My questions</To>.</>],
  ['Do I need an account?',
    <>You can browse and fill your cart without one. To order, save favorites or ask a question, please
      {' '}<To to="/register">create an account</To>.</>],
  ['How do I pay?',
    <>This shop is a demo: payment is simulated and no card details are asked for or stored.</>],
  ['Where is my order?',
    <>Every order and its progress (placed, confirmed, shipped, delivered) is in <To to="/orders">My orders</To>.</>],
  ['Can I cancel an order?',
    <>Yes, until it is shipped. <To to="/contact">Contact us</To> with your order number and we will cancel it.</>],
];

export function FaqPage() {
  return (
    <InfoLayout title="Frequently asked questions" subtitle="Quick answers to what customers ask most">
      <Box>
        {FAQ.map(([question, answer], index) => (
          <Accordion key={question} defaultExpanded={index === 0} disableGutters elevation={0}
            sx={{ borderBottom: 1, borderColor: 'divider', '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 600 }}>{question}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary">{answer}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </InfoLayout>
  );
}

export function ShippingReturnsPage() {
  return (
    <InfoLayout title="Shipping & returns" subtitle="Free shipping on every order">
      <Section title="Shipping">
        <P>Shipping is free, whatever the order size.</P>
        <P>Orders placed on a working day before 16:00 leave our warehouse the same day. Delivery in Turkey
          usually takes 1–3 working days.</P>
        <P>You can follow every step in <To to="/orders">My orders</To>.</P>
      </Section>
      <Section title="Returns">
        <P>You can return a product within 14 days of delivery, unused and in its original package.</P>
        <P>Spare parts that have already been installed (for example a screen or a battery) cannot be returned,
          unless they are faulty. If you are unsure whether a part fits, ask on its product page before ordering.</P>
      </Section>
      <Section title="Faulty products">
        <P>If a product arrives damaged or stops working because of a manufacturing fault, we replace it or refund
          it. <To to="/contact">Contact us</To> with your order number and a short description of the problem.</P>
      </Section>
    </InfoLayout>
  );
}

export function ContactPage() {
  const rows = [
    [QuestionAnswerOutlinedIcon, 'Questions about a product',
      'Ask on the product page; the answer appears there and in "My questions".'],
    [ReceiptLongOutlinedIcon, 'Your orders', <>See the status of every order in <To to="/orders">My orders</To>.</>],
    [MailOutlineIcon, 'E-mail', 'support@umtech.example'],
    [ScheduleIcon, 'Working hours', 'Monday to Friday, 09:00–18:00'],
  ];
  return (
    <InfoLayout title="Contact" subtitle="We are happy to help">
      <Stack spacing={2.5}>
        {rows.map(([Icon, title, text]) => (
          <Stack key={title} direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: 'action.hover', color: 'primary.main',
              display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
              <Typography color="text.secondary">{text}</Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        UmTech is a course project, so the e-mail address above is only an example.
      </Typography>
    </InfoLayout>
  );
}
