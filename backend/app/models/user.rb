class User < ApplicationRecord
  has_secure_password
  has_many :sessions, dependent: :destroy
  has_many :decks, dependent: :destroy
  has_many :tags, dependent: :destroy

  normalizes :email_address, with: ->(e) { e.strip.downcase }
  validates :email_address, presence: true, uniqueness: true

  # Only when a new password is set, so existing passwords keep working.
  validate :password_meets_policy, if: -> { password.present? }

  def as_json(options = {})
    super({ except: [ :password_digest ] }.merge(options))
  end

  private
    def password_meets_policy
      error = PasswordPolicy.new(password, email_address: email_address).error
      errors.add(:password, error) if error
    end
end
