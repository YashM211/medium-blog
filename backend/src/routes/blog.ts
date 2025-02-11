import { Hono } from "hono"
import { PrismaClient } from '@prisma/client/edge'
import { withAccelerate } from '@prisma/extension-accelerate'
import  {sign,verify,decode}  from 'hono/jwt'
import { createBlogInput, updateBlogInput } from "@yashm211/medium-blog"


export const blogRouter = new Hono<{
    Bindings:{
        DATABASE_URL:string
        JWT_SECRET:string
    },
    Variables:{
        authorId:number
    }
}>()

blogRouter.use('/*',async(c,next)=>{
    try{
        const authheader = c.req.header("authorization")||"";
        const resp = await verify(authheader,c.env.JWT_SECRET);
        console.log(resp.id)
        if(!resp){
            return c.json({
                msg:"You are not logged in"
            })
        }
        else{
            c.set("authorId" , Number(resp.id));
            await next();
        } 
    }
    catch(e){
        return c.json({
            msg:"You are not logged in"
        })
    }
})

blogRouter.post('/', async(c) => {
    const prisma = new PrismaClient({
      datasourceUrl: c.env.DATABASE_URL,
      }).$extends(withAccelerate())

      const body = await c.req.json();
      const {success} = createBlogInput.safeParse(body);
          if(!success){
              return c.json({
                  message:"Check your Inputs"
              })
          }
      const blog = await prisma.blog.create({
        data:{
            authorId :c.get("authorId"),
            content :body.content,
            title : body.title
        }
      })
    return c.json({
        id:blog.id
    })
})
blogRouter.put('/',async (c) => {
  const prisma = new PrismaClient({
      datasourceUrl: c.env.DATABASE_URL,
      }).$extends(withAccelerate())

      const body = await c.req.json();
      const {success} = updateBlogInput.safeParse(body);
          if(!success){
              return c.json({
                  message:"Check your Inputs"
              })
          }
      const blog = await prisma.blog.update({
        where:{
            id:body.id,
            authorId:c.get("authorId")
        },
        data:{
            content :body.content,
            title : body.title
        }
      })
    return c.json({
        id:blog.id
    })
})

blogRouter.get('/bulk', async(c) => {
  const prisma = new PrismaClient({
      datasourceUrl: c.env.DATABASE_URL,
      }).$extends(withAccelerate())
      const blogs = await prisma.blog.findMany()
    return c.json({
        blogs:blogs
    })
})

blogRouter.get('/:id',async (c) => {
  const prisma = new PrismaClient({
      datasourceUrl: c.env.DATABASE_URL,
      }).$extends(withAccelerate())

      const id = c.req.param("id")
      const blog = await prisma.blog.findFirst({
        where:{
            id:Number(id),
        
        }
      })
    return c.json({
        blog:blog
    })
})