import express, { Request, Response } from 'express';
import cors from 'cors';
import userRoutes from './handlers/users';
import productRoutes from './handlers/products';
import orderRoutes from './handlers/orders';


const app: express.Application = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
    res.send('Online Store API');
});

// MIDDLEWARES
userRoutes(app);
productRoutes(app);
orderRoutes(app);


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


export default app;