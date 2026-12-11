# Preview all emails at http://localhost:8000/rails/mailers/passwords_mailer
class PasswordsMailerPreview < ActionMailer::Preview
  def reset
    PasswordsMailer.reset(User.take)
  end

  def changed
    PasswordsMailer.changed(User.take)
  end
end
