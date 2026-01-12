/**
 * @file A strict Papier grammar for tree-sitter
 * @author Dietrich Daroch <Dietrich@Daroch.me>
 * @license MIT
 */

// https://tree-sitter.github.io/tree-sitter/creating-parsers/3-writing-the-grammar.html
// https://medium.com/@linz07m/designing-effective-tree-sitter-grammars-84411ebdf830

// TODO: Hide unwanted rules from the AST (https://tree-sitter.github.io/tree-sitter/creating-parsers/3-writing-the-grammar.html#hiding-rules)
module.exports = grammar({
  name: 'papier',

  extras: $ => [],
  supertypes: $ => [],

  rules: {
    // Document
    // ========
    document: $ => repeat(
      choice(
        $.comment,
        $.sub_document,
      )
    ),

    // Comment
    // -------
    comment: _ => token.immediate(/[^\n]*/),

    // Sub-document
    // ------------
    sub_document: $ => seq(
      '# ', $.sub_document_header, '{\n',
      field('raw_subdocument', $._sub_document_content),
      '}\n',
    ),
    // TODO: Relax the title?
    sub_document_header: $ => seq(
      $.sub_document_title,
      optional(
        field('type', $.type),
        ' ',
      ),
    ),
    sub_document_title: $ => seq(
      repeat(
        choice(
          field('word', $.word),
          field('tag', $.tag),
        ),
        ' ',
      ),
    ),

    // TODO: Allow unicode, emoji, and everything
    word: $ => seq(
      repeat1(/_?[A-Fa-f0-9]+/),
    ),
    tag: $ => seq(
      '#',
      repeat1(/_?[A-Fa-f0-9]+/),
    ),
    type: $ => seq(
      '@',
      repeat1(/_?[A-Fa-f0-9]+/),
    ),

    _sub_document_content: $ => repeat(
      seq(
        '\t',
        $.line_content,
        '\n',
      )
    ),
    line_content: _ => token.immediate(/[^\n]*/),
  },
});
