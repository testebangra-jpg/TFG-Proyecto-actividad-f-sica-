import 'reflect-metadata';
import { config } from 'dotenv';

config();

import('./bootstrap').then(({ bootstrap }) => bootstrap());
