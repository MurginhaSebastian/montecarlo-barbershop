import { initMenu } from './menu';
import { initInquiryForm } from './inquiry-form';

initMenu();
document.querySelectorAll<HTMLFormElement>('form[data-inquiry-form]').forEach(initInquiryForm);
