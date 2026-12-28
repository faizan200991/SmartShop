import { resetDemo, clearDemo } from '../demoBackend';
export async function seedFullDemoSuite(){resetDemo();return true;}
export async function seed50Products(){resetDemo();}
export async function clearDatabase(){clearDemo();}
