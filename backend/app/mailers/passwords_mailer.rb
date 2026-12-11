class PasswordsMailer < ApplicationMailer
  def reset(user)
    @user = user
    # In the fragment, so browsers never send the token to a server.
    @reset_url = app_url("/reset-password#token=#{user.password_reset_token}")
    mail subject: "Reset your Memeo password", to: user.email_address
  end

  def changed(user)
    @forgot_password_url = app_url("/forgot-password")
    mail subject: "Your Memeo password was changed", to: user.email_address
  end
end
