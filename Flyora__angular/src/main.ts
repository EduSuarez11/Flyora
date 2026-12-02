import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './core/app.config';
import { Layout } from './modules/area_portal/_shared_/views/Layout/layout';


bootstrapApplication(Layout, appConfig)
  .catch((err) => console.error(err));
