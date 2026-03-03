class Task < ApplicationRecord
  validates :title, presence: true, length: { maximum: 500 }
  validates :completed, inclusion: { in: [true, false] }

  after_initialize do
    self.completed = false if completed.nil?
  end
end
