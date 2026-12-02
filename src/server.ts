import express, { Request, Response } from 'express';
import cors from 'cors';


const app: express.Application = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
    res.send('Online Store API');
});

// MIDDLEWARES

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


export default app;