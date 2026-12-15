import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { type LoginFormValues, loginSchema } from '@/lib/schemas/auth'

export function LoginForm() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')

  const from =
    (location.state as { from?: string } | null)?.from ?? '/dashboard/projects'

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (mode === 'sign-in') {
        await signIn(values.email, values.password)
        toast.success('Signed in')
      } else {
        await signUp(values.email, values.password)
        toast.success('Account created — check email if confirmation is required')
      }
      navigate(from, { replace: true })
    } catch (err) {
      toast.error((err as Error).message || 'Authentication failed')
    }
  })

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.email}>
          <FieldLabel htmlFor="login-email">Email</FieldLabel>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            {...form.register('email')}
          />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.password}>
          <FieldLabel htmlFor="login-password">Password</FieldLabel>
          <Input
            id="login-password"
            type="password"
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            {...form.register('password')}
          />
          <FieldError errors={[form.formState.errors.password]} />
        </Field>
      </FieldGroup>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 rounded border border-input accent-primary"
          checked={mode === 'sign-up'}
          onChange={(e) =>
            setMode(e.target.checked ? 'sign-up' : 'sign-in')
          }
        />
        <span className="text-muted-foreground">Create new account instead</span>
      </label>

      <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
        {form.formState.isSubmitting
          ? 'Please wait…'
          : mode === 'sign-in'
            ? 'Sign in'
            : 'Create account'}
      </Button>
    </form>
  )
}