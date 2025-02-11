import { Hono } from "hono"
import { PrismaClient } from '@prisma/client/edge'
import { withAccelerate } from '@prisma/extension-accelerate'
import  {sign,verify,decode}  from 'hono/jwt'
import { signinInput, signupInput } from "@yashm211/medium-blog"


export const userRouter = new Hono<{
    Bindings:{
        DATABASE_URL:string
        JWT_SECRET:string
    }
}>()

userRouter.post('/signup',async (c) => {

  const prisma = new PrismaClient({
  datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())
  try{
    const body =await c.req.json();
    const {success} = signupInput.safeParse(body);
    if(!success){
        return c.json({
            message:"Check your Inputs"
        })
    }
    const user = await prisma.user.create({
      data:{
        username:body.username,
        password:body.password,
        namw:body.name
      }
    })
    const token =await sign({id:user.id} ,c.env.JWT_SECRET)
    return c.json({
      token:token
    })
  }catch(e){
    return c.json({
      msg:"Sigunp Failed"
    })
  }
 
})
userRouter.post('/signin', async(c) => {
  const prisma = new PrismaClient({
  datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())
  try{
    const body =await c.req.json();
    const {success} = signinInput.safeParse(body);
    if(!success){
        return c.json({
            message:"Check your Inputs"
        })
    }
    const user = await prisma.user.findFirst({
      where:{
        username:body.username,
        password:body.password,
      }
    })
    if(!user){
       c.status(403);
       return c.json({
        msg:"Incorrect credentials"
      })
    }
    const token =await sign({id:user.id} ,c.env.JWT_SECRET)
    return c.json({
      token:token
    })
  }catch(e){
    return c.json({
      msg:"Signin Failed"
    })
  }
})