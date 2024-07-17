import { zodResolver } from "@hookform/resolvers/zod"
import type { MetaFunction } from "@remix-run/node"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "~/components/ui/form"
import { Header } from "~/components/ui/header"
import { Input } from "~/components/ui/input"

const FormSchema = z.object({
  url: z.string().min(2, {
    message: "Username must be at least 2 characters."
  }),
  id: z.string()
})

export const meta: MetaFunction = () => {
  return [
    { title: "New Remix App" },
    { name: "description", content: "Welcome to Remix!" }
  ]
}

function generateRandomString(length: number): string {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

function useRandomID() {
  const [id, setId] = useState<string>("")
  useEffect(() => {
    setId(generateRandomString(10))
  }, [])
  return id
}

export default function Index() {
  const id = useRandomID()
  console.log(id)

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: "onBlur",
    defaultValues: {
      url: "",
      id
    }
  })
  form.resetField("id")

  function onSubmit(data: z.infer<typeof FormSchema>) {
    console.log(data)
  }

  return (
    <div className="font-sans">
      <Header />
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="h-svh max-w-[640px] space-y-6 mx-auto flex flex-col justify-center"
      >
        <Form {...form}>
          <Card>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL to Shorten</FormLabel>
                    <div className="flex space-x-4">
                      <FormControl>
                        <Input
                          placeholder="e.g. https://yamitzky.dev/long/long/path"
                          {...field}
                        />
                      </FormControl>
                      <Button type="submit">Submit</Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom URL</FormLabel>
                    <div className="flex items-center space-x-2">
                      <div className="text-slate-500">{location.origin}/</div>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </Form>
      </form>
    </div>
  )
}
