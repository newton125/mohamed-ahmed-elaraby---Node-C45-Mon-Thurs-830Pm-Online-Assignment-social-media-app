import express from 'express';
import {authRouter} from './modules/index.js';
import {globalErrorHandler} from './middleware/index.js';
import { connectDB , redisconnection} from './DB/index.js';

const boostrap = async (): Promise<void> => {
    const app: express.Express = express();
    app.use(express.json());
    app.use('/auth', authRouter);
    app.get('/', (req: express.Request, res: express.Response, next: express.NextFunction) => {
    return    res.status(200).json({message:"done"});
    });
    app.get('/*dummy', (req: express.Request, res: express.Response, next: express.NextFunction) => {
      return  res.status(404).json({message:"Invalid application routing"});
    });
  await  connectDB()

  await  redisconnection()
app.use(globalErrorHandler);
    app.listen(3000,()=>{
        console.log("Application is listening on port 3000");
    })
    console.log("Bootstrapping the application...");
}
export default boostrap;