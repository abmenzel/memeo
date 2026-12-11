# NIST SP 800-63B: a minimum length and a blocklist, but no composition rules. has_secure_password caps the length at
# bcrypt's 72 bytes.
class PasswordPolicy
  MIN_LENGTH = 15
  MIN_DISTINCT_CHARACTERS = 5
  MIN_EMAIL_NAME_LENGTH = 4

  def initialize(password, email_address: nil)
    @password = password.to_s
    @email_name = email_address.to_s.downcase.split("@").first.to_s
  end

  def error
    if @password.length < MIN_LENGTH
      "must be at least #{MIN_LENGTH} characters"
    elsif @password.chars.uniq.size < MIN_DISTINCT_CHARACTERS
      "is too repetitive"
    elsif contains_context_word?
      "must not contain your email address or the name of this app"
    elsif BreachedPasswords.include?(@password)
      "has appeared in a known data breach, so choose a different one"
    end
  end

  private
    def contains_context_word?
      words = [ "memeo" ]
      words << @email_name if @email_name.length >= MIN_EMAIL_NAME_LENGTH
      words.any? { |word| @password.downcase.include?(word) }
    end
end
