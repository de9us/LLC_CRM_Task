using System.ComponentModel.DataAnnotations;

namespace ContactApp.Models
{
    public class Contact
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string MobilePhone { get; set; } = string.Empty;

        [StringLength(100)]
        public string? JobTitle { get; set; }

        public DateTime? BirthDate { get; set; }
    }
}

