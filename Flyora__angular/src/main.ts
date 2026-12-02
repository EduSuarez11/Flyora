import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { Layout } from './app/modules/area_portal/_shared_/views/Layout/layout';

bootstrapApplication(Layout, appConfig)
  .catch((err) => console.error(err));
