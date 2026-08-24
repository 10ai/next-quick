import { execFile } from 'child_process';
import util from 'util';

// Runs a binary with an argument list, without going through a shell
const execFileAsync = util.promisify(execFile);

export default execFileAsync;
